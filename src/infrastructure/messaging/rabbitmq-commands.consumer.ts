import type { Channel, ConsumeMessage } from 'amqplib';

import {
    BadRequestException,
    Inject,
    Injectable,
    Logger,
    OnApplicationBootstrap,
    OnModuleDestroy,
} from '@nestjs/common';

import { RABBITMQ_CONNECTION } from './rabbitmq.module';
import { RabbitMqConnection } from './rabbitmq.connection';
import { RABBITMQ_COMMAND_HANDLERS, RabbitMqCommandHandler } from './rabbitmq-command-handler';
import { InvalidRabbitMqMessageError, parseRabbitMqMessageBody } from './rabbitmq-message.parser';

@Injectable()
export class RabbitMqCommandsConsumer implements OnApplicationBootstrap, OnModuleDestroy {
    private readonly logger = new Logger(RabbitMqCommandsConsumer.name);
    private readonly handlerByRoutingKey: Map<string, RabbitMqCommandHandler>;
    private channel: Channel | null = null;
    private consumerTag: string | null = null;
    private listening = false;

    constructor(
        @Inject(RABBITMQ_CONNECTION) private readonly connection: RabbitMqConnection,
        @Inject(RABBITMQ_COMMAND_HANDLERS) handlers: RabbitMqCommandHandler[]
    ) {
        this.handlerByRoutingKey = this.indexHandlers(handlers);
    }

    public get isListening(): boolean {
        return this.listening;
    }

    public async onApplicationBootstrap(): Promise<void> {
        if (!this.connection.isEnabled) {
            this.logger.warn('RabbitMQ consumer is disabled: URL is not configured');
            return;
        }

        const { commandsExchange, commandsQueue } = this.connection.options;
        const routingKeys = [...this.handlerByRoutingKey.keys()];

        if (routingKeys.length === 0) {
            this.logger.warn('RabbitMQ consumer started with no command handlers');
            return;
        }

        this.channel = await this.connection.createChannel();
        await this.channel.assertExchange(commandsExchange, 'topic', { durable: true });
        await this.channel.assertQueue(commandsQueue, { durable: true });

        for (const routingKey of routingKeys) {
            await this.channel.bindQueue(commandsQueue, commandsExchange, routingKey);
        }

        await this.channel.prefetch(1);

        const consumeResult = await this.channel.consume(
            commandsQueue,
            message => {
                void this.handleMessage(message);
            },
            { noAck: false }
        );

        this.consumerTag = consumeResult.consumerTag;
        this.listening = true;
        this.logger.log(`Listening on queue "${commandsQueue}" (${routingKeys.join(', ')})`);
    }

    public async onModuleDestroy(): Promise<void> {
        this.listening = false;
        if (this.channel && this.consumerTag) {
            await this.channel.cancel(this.consumerTag);
        }

        if (this.channel) {
            await this.channel.close();
            this.channel = null;
        }
    }

    private indexHandlers(handlers: RabbitMqCommandHandler[]): Map<string, RabbitMqCommandHandler> {
        const handlerByRoutingKey = new Map<string, RabbitMqCommandHandler>();

        for (const handler of handlers) {
            if (handlerByRoutingKey.has(handler.routingKey)) {
                throw new Error(`Duplicate RabbitMQ command handler for routing key "${handler.routingKey}"`);
            }

            handlerByRoutingKey.set(handler.routingKey, handler);
        }

        return handlerByRoutingKey;
    }

    private async handleMessage(message: ConsumeMessage | null): Promise<void> {
        if (!message || !this.channel) {
            return;
        }

        const routingKey = message.fields.routingKey;
        const handler = this.handlerByRoutingKey.get(routingKey);

        if (!handler) {
            this.logger.warn(`Unsupported routing key "${routingKey}", message nacked without requeue`);
            this.channel.nack(message, false, false);
            return;
        }

        try {
            const payload = parseRabbitMqMessageBody(message.content);
            await handler.handle(payload, {
                exchange: this.connection.options.commandsExchange,
                routingKey,
            });
            this.channel.ack(message);
        } catch (error: unknown) {
            if (error instanceof InvalidRabbitMqMessageError || error instanceof BadRequestException) {
                this.logger.warn(`Poison message on "${routingKey}": ${this.formatError(error)}`);
                this.channel.ack(message);
                return;
            }

            this.logger.error(`Handler failed for "${routingKey}", message requeued: ${this.formatError(error)}`);
            this.channel.nack(message, false, true);
        }
    }

    private formatError(error: unknown): string {
        return error instanceof Error ? error.message : String(error);
    }
}
