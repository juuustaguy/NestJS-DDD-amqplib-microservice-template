import './load-env';

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';

import { environment } from '@example/environment/environment';

import { AppModule } from './app/app.module';

async function bootstrap(): Promise<void> {
    if (!environment.rabbitMqOptions.url) {
        throw new Error(
            'RabbitMQ URL is required. Set EXAMPLE_SERVICE_RABBITMQ_* env vars.'
        );
    }

    const app = await NestFactory.create<NestExpressApplication>(AppModule, { cors: false });
    app.enableShutdownHooks();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.listen(environment.httpPort);
}

bootstrap().catch((error: unknown) => {
    // eslint-disable-next-line no-console
    console.error('Application failed with', error);
});
