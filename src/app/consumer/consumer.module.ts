import { Module } from '@nestjs/common';

import { RabbitMqCommandsConsumer } from '@example/infrastructure/messaging/rabbitmq-commands.consumer';
import { HttpClientModule } from '@example/app-customs/http-client/http-client.module';

import {
    RABBITMQ_COMMAND_HANDLER_CLASSES,
    rabbitMqCommandHandlersProvider,
} from './rabbitmq-command-handlers';

/** Application entry points (RabbitMQ command handlers). */
@Module({
    imports: [HttpClientModule],
    providers: [
        ...RABBITMQ_COMMAND_HANDLER_CLASSES,
        rabbitMqCommandHandlersProvider,
        RabbitMqCommandsConsumer,
    ],
    exports: [RabbitMqCommandsConsumer],
})
export class ConsumerModule {}
