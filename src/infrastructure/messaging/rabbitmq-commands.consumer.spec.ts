import type { Channel, ConsumeMessage } from 'amqplib';

import { BadRequestException } from '@nestjs/common';

import { mock } from '@example/test/test-utils';

import { RabbitMqCommandHandler } from './rabbitmq-command-handler';
import { RabbitMqCommandsConsumer } from './rabbitmq-commands.consumer';
import { InvalidRabbitMqMessageError } from './rabbitmq-message.parser';
import { RabbitMqConnection } from './rabbitmq.connection';

describe('RabbitMqCommandsConsumer', () => {
    let connection: jest.Mocked<RabbitMqConnection>;
    let channel: jest.Mocked<Channel>;
    let messageHandler: ((message: ConsumeMessage | null) => void) | undefined;
    let handler: jest.Mocked<RabbitMqCommandHandler>;

    const rabbitMqOptions = {
        url: 'amqp://localhost:5672',
        commandsExchange: 'example.commands.v1',
        eventsExchange: 'example.events.v1',
        commandsQueue: 'example-service.commands',
    };

    const createMessage = (routingKey: string, content: Buffer): ConsumeMessage => ({
        content,
        fields: {
            routingKey,
            consumerTag: 'tag-1',
            deliveryTag: 1,
            redelivered: false,
            exchange: 'example.commands.v1',
        },
        properties: {
            contentType: 'application/json',
            headers: {},
        },
    } as ConsumeMessage);

    beforeEach(() => {
        messageHandler = undefined;

        channel = mock<jest.Mocked<Channel>>({
            assertExchange: jest.fn().mockResolvedValue(undefined),
            assertQueue: jest.fn().mockResolvedValue(undefined),
            bindQueue: jest.fn().mockResolvedValue(undefined),
            prefetch: jest.fn().mockResolvedValue(undefined),
            consume: jest.fn().mockImplementation((queueName: string, onMessage: (message: ConsumeMessage | null) => void) => {
                void queueName;
                messageHandler = onMessage;

                return Promise.resolve({ consumerTag: 'tag-1' });
            }),
            ack: jest.fn(),
            nack: jest.fn(),
            cancel: jest.fn().mockResolvedValue(undefined),
            close: jest.fn().mockResolvedValue(undefined),
        });

        connection = mock<jest.Mocked<RabbitMqConnection>>({
            isEnabled: true,
            options: rabbitMqOptions,
            createChannel: jest.fn().mockResolvedValue(channel),
        });

        handler = {
            routingKey: 'example.command.ping',
            handle: jest.fn().mockResolvedValue(undefined),
        };
    });

    it('should throw when duplicate routing keys are registered', () => {
        const duplicateHandler: RabbitMqCommandHandler = {
            routingKey: handler.routingKey,
            handle: jest.fn(),
        };

        expect(() => new RabbitMqCommandsConsumer(connection, [handler, duplicateHandler])).toThrow(
            `Duplicate RabbitMQ command handler for routing key "${handler.routingKey}"`
        );
    });

    it('should skip bootstrap when RabbitMQ is disabled', async () => {
        Object.defineProperty(connection, 'isEnabled', { value: false });

        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        expect(connection.createChannel).not.toHaveBeenCalled();
    });

    it('should skip bootstrap when no command handlers are registered', async () => {
        const consumer = new RabbitMqCommandsConsumer(connection, []);

        await consumer.onApplicationBootstrap();

        expect(connection.createChannel).not.toHaveBeenCalled();
    });

    it('should bind queue and start consuming on bootstrap', async () => {
        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        expect(channel.assertExchange).toHaveBeenCalledExactlyOnceWith('example.commands.v1', 'topic', { durable: true });
        expect(channel.assertQueue).toHaveBeenCalledExactlyOnceWith('example-service.commands', { durable: true });
        expect(channel.bindQueue).toHaveBeenCalledExactlyOnceWith(
            'example-service.commands',
            'example.commands.v1',
            'example.command.ping'
        );
        expect(channel.prefetch).toHaveBeenCalledExactlyOnceWith(1);
        expect(channel.consume).toHaveBeenCalledTimes(1);
        expect(messageHandler).toBeDefined();
    });

    it('should cancel consumer and close channel on destroy', async () => {
        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();
        await consumer.onModuleDestroy();

        expect(channel.cancel).toHaveBeenCalledExactlyOnceWith('tag-1');
        expect(channel.close).toHaveBeenCalledTimes(1);
    });

    it('should ack message after successful handler execution', async () => {
        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        messageHandler?.(createMessage(handler.routingKey, Buffer.from('{"message_id":"msg-1"}')));
        await new Promise(resolve => setImmediate(resolve));

        expect(handler.handle).toHaveBeenCalledExactlyOnceWith(
            { message_id: 'msg-1' },
            {
                exchange: 'example.commands.v1',
                routingKey: handler.routingKey,
            }
        );
        expect(channel.ack).toHaveBeenCalledTimes(1);
        expect(channel.nack).not.toHaveBeenCalled();
    });

    it('should nack unsupported routing key without requeue', async () => {
        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        messageHandler?.(createMessage('example.command.unknown', Buffer.from('{}')));
        await new Promise(resolve => setImmediate(resolve));

        expect(handler.handle).not.toHaveBeenCalled();
        expect(channel.nack).toHaveBeenCalledExactlyOnceWith(expect.anything(), false, false);
        expect(channel.ack).not.toHaveBeenCalled();
    });

    it('should ack poison message on invalid JSON body', async () => {
        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        messageHandler?.(createMessage(handler.routingKey, Buffer.from('not-json')));
        await new Promise(resolve => setImmediate(resolve));

        expect(handler.handle).not.toHaveBeenCalled();
        expect(channel.ack).toHaveBeenCalledTimes(1);
        expect(channel.nack).not.toHaveBeenCalled();
    });

    it('should ack poison message when handler throws BadRequestException', async () => {
        handler.handle.mockRejectedValueOnce(new BadRequestException('messageId should not be empty'));

        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        messageHandler?.(createMessage(handler.routingKey, Buffer.from('{"message_id":""}')));
        await new Promise(resolve => setImmediate(resolve));

        expect(channel.ack).toHaveBeenCalledTimes(1);
        expect(channel.nack).not.toHaveBeenCalled();
    });

    it('should ack poison message when handler throws InvalidRabbitMqMessageError', async () => {
        handler.handle.mockRejectedValueOnce(new InvalidRabbitMqMessageError('invalid payload'));

        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        messageHandler?.(createMessage(handler.routingKey, Buffer.from('{"message_id":"msg-1"}')));
        await new Promise(resolve => setImmediate(resolve));

        expect(channel.ack).toHaveBeenCalledTimes(1);
        expect(channel.nack).not.toHaveBeenCalled();
    });

    it('should requeue message when handler throws unexpected error', async () => {
        handler.handle.mockRejectedValueOnce(new Error('database unavailable'));

        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        const message = createMessage(handler.routingKey, Buffer.from('{"message_id":"msg-1"}'));
        messageHandler?.(message);
        await new Promise(resolve => setImmediate(resolve));

        expect(channel.nack).toHaveBeenCalledExactlyOnceWith(message, false, true);
        expect(channel.ack).not.toHaveBeenCalled();
    });

    it('should ignore null message', async () => {
        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        messageHandler?.(null);
        await new Promise(resolve => setImmediate(resolve));

        expect(handler.handle).not.toHaveBeenCalled();
        expect(channel.ack).not.toHaveBeenCalled();
        expect(channel.nack).not.toHaveBeenCalled();
    });

    it('should no-op on destroy when consumer was never started', async () => {
        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await expect(consumer.onModuleDestroy()).resolves.toBeUndefined();

        expect(channel.cancel).not.toHaveBeenCalled();
        expect(channel.close).not.toHaveBeenCalled();
    });

    it('should requeue message when handler throws non-Error value', async () => {
        handler.handle.mockRejectedValueOnce('database unavailable');

        const consumer = new RabbitMqCommandsConsumer(connection, [handler]);

        await consumer.onApplicationBootstrap();

        const message = createMessage(handler.routingKey, Buffer.from('{"message_id":"msg-1"}'));
        messageHandler?.(message);
        await new Promise(resolve => setImmediate(resolve));

        expect(channel.nack).toHaveBeenCalledExactlyOnceWith(message, false, true);
    });
});
