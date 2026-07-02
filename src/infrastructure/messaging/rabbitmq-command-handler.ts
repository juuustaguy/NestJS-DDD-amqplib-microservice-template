import { RabbitMqCommandContext } from './rabbitmq-command-context';

export interface RabbitMqCommandHandler {
    readonly routingKey: string;

    handle(payload: unknown, context: RabbitMqCommandContext): Promise<void>;
}

export const RABBITMQ_COMMAND_HANDLERS = 'RABBITMQ_COMMAND_HANDLERS';
