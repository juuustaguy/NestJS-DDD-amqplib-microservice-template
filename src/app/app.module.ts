import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ConfigService } from '@example/app-customs/config/config.service';
import { ConfigModule } from '@example/app-customs/config/config.module';
import { LoggerModule } from '@example/app-customs/logger/logger.module';
import { ConsumerModule } from '@example/app-consumer/consumer.module';
import { HealthModule } from '@example/app-service/health/health.module';
import { ConsoleLoggerTransport, GelfLoggerTransport, LoggerTransport } from '@example/infrastructure/logger';
import { RabbitMqModule } from '@example/infrastructure/messaging/rabbitmq.module';

import { RestModule } from './controller/rest.module';
import { LoggingInterceptor } from './interceptors/logging.interceptor';

@Module({
    imports: [
        ConfigModule.register(),
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                ...config.env.connectionOptions,
            }),
        }),
        LoggerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => {
                const transports: LoggerTransport[] = [];
                if (config.env.consoleLoggerEnable) {
                    transports.push(new ConsoleLoggerTransport());
                }
                if (config.env.httpLoggerUrl) {
                    transports.push(new GelfLoggerTransport(config.env.httpLoggerUrl, { host: 'example-service' }));
                }
                return { transports };
            },
        }),
        RabbitMqModule.register(),
        ConsumerModule,
        HealthModule,
        RestModule,
    ],
    providers: [
        { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    ],
})
export class AppModule {}
