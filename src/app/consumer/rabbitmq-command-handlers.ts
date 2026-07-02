import { FactoryProvider, Type } from '@nestjs/common';

import {
    RABBITMQ_COMMAND_HANDLERS,
    RabbitMqCommandHandler,
} from '@example/infrastructure/messaging/rabbitmq-command-handler';

/** All command handlers: add the class here and in the provider `inject` below. */
export const RABBITMQ_COMMAND_HANDLER_CLASSES: Type<RabbitMqCommandHandler>[] = [];

export const rabbitMqCommandHandlersProvider: FactoryProvider<RabbitMqCommandHandler[]> = {
    provide: RABBITMQ_COMMAND_HANDLERS,
    useFactory: (...handlers: RabbitMqCommandHandler[]) => handlers,
    inject: RABBITMQ_COMMAND_HANDLER_CLASSES,
};
