import { DynamicModule, Module, OnModuleDestroy } from '@nestjs/common';

import { environment, environmentTest } from '@example/environment/environment';

import { RabbitMqConnection } from './rabbitmq.connection';

export const RABBITMQ_CONNECTION = 'RABBITMQ_CONNECTION';

@Module({})
export class RabbitMqModule implements OnModuleDestroy {
    private static connection: RabbitMqConnection | null = null;

    public static register(): DynamicModule {
        const activeEnvironment = process.env.NODE_ENV === 'test' ? environmentTest : environment;
        const connection = new RabbitMqConnection(activeEnvironment.rabbitMqOptions);
        RabbitMqModule.connection = connection;

        return {
            global: true,
            module: RabbitMqModule,
            providers: [
                { provide: RABBITMQ_CONNECTION, useValue: connection },
            ],
            exports: [RABBITMQ_CONNECTION],
        };
    }

    public async onModuleDestroy(): Promise<void> {
        await RabbitMqModule.connection?.close();
    }
}
