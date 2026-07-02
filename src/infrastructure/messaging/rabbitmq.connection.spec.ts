import type { Channel } from 'amqplib';
import { connect } from 'amqplib';

import { RabbitMqOptions } from '@example/environment/interfaces/rabbit-mq-options';

import { RabbitMqConnection } from './rabbitmq.connection';

jest.mock('amqplib', () => ({
    connect: jest.fn(),
}));

type AmqpConnection = Awaited<ReturnType<typeof connect>>;

function mockAmqpConnection(connection: {
    createChannel: jest.Mock;
    close: jest.Mock;
}): AmqpConnection {
    return connection as unknown as AmqpConnection;
}

describe('RabbitMqConnection', () => {
    const rabbitMqOptions: RabbitMqOptions = {
        url: 'amqp://localhost:5672',
        commandsExchange: 'example.commands.v1',
        eventsExchange: 'example.events.v1',
        commandsQueue: 'example-service.commands',
    };

    beforeEach(() => {
        jest.mocked(connect).mockReset();
    });

    it('should expose configured options', () => {
        const connection = new RabbitMqConnection(rabbitMqOptions);

        expect(connection.options).toEqual(rabbitMqOptions);
    });

    it('should report disabled when url is not configured', () => {
        const connection = new RabbitMqConnection({
            ...rabbitMqOptions,
            url: null,
        });

        expect(connection.isEnabled).toBe(false);
    });

    it('should return null from connect when url is not configured', async () => {
        const connection = new RabbitMqConnection({
            ...rabbitMqOptions,
            url: null,
        });

        await expect(connection.connect()).resolves.toBeNull();
        expect(connect).not.toHaveBeenCalled();
    });

    it('should connect once and reuse amqp connection', async () => {
        const amqpConnection = {
            createChannel: jest.fn(),
            close: jest.fn().mockResolvedValue(undefined),
        };
        jest.mocked(connect).mockResolvedValue(mockAmqpConnection(amqpConnection));

        const connection = new RabbitMqConnection(rabbitMqOptions);

        await expect(connection.connect()).resolves.toBe(amqpConnection);
        await expect(connection.connect()).resolves.toBe(amqpConnection);
        expect(connect).toHaveBeenCalledExactlyOnceWith('amqp://localhost:5672');
    });

    it('should create channel from amqp connection', async () => {
        const channel = {} as Channel;
        const amqpConnection = {
            createChannel: jest.fn().mockResolvedValue(channel),
            close: jest.fn().mockResolvedValue(undefined),
        };
        jest.mocked(connect).mockResolvedValue(mockAmqpConnection(amqpConnection));

        const connection = new RabbitMqConnection(rabbitMqOptions);

        await expect(connection.createChannel()).resolves.toBe(channel);
        expect(amqpConnection.createChannel).toHaveBeenCalledTimes(1);
    });

    it('should throw when createChannel is called without configured url', async () => {
        const connection = new RabbitMqConnection({
            ...rabbitMqOptions,
            url: null,
        });

        await expect(connection.createChannel()).rejects.toThrow('RabbitMQ URL is not configured');
    });

    it('should close amqp connection and allow reconnect', async () => {
        const amqpConnection = {
            createChannel: jest.fn(),
            close: jest.fn().mockResolvedValue(undefined),
        };
        jest.mocked(connect).mockResolvedValue(mockAmqpConnection(amqpConnection));

        const connection = new RabbitMqConnection(rabbitMqOptions);

        await connection.connect();
        await connection.close();

        expect(amqpConnection.close).toHaveBeenCalledTimes(1);
        await connection.connect();
        expect(connect).toHaveBeenCalledTimes(2);
    });

    it('should no-op close when connection was never opened', async () => {
        const connection = new RabbitMqConnection(rabbitMqOptions);

        await expect(connection.close()).resolves.toBeUndefined();
        expect(connect).not.toHaveBeenCalled();
    });

    it('should ping broker by opening and closing a channel', async () => {
        const channel = {
            close: jest.fn().mockResolvedValue(undefined),
        } as unknown as Channel;
        const amqpConnection = {
            createChannel: jest.fn().mockResolvedValue(channel),
            close: jest.fn().mockResolvedValue(undefined),
        };
        jest.mocked(connect).mockResolvedValue(mockAmqpConnection(amqpConnection));

        const connection = new RabbitMqConnection(rabbitMqOptions);

        await expect(connection.ping()).resolves.toBeUndefined();
        expect(channel.close).toHaveBeenCalledTimes(1);
    });

    it('should throw from ping when url is not configured', async () => {
        const connection = new RabbitMqConnection({
            ...rabbitMqOptions,
            url: null,
        });

        await expect(connection.ping()).rejects.toThrow('RabbitMQ URL is not configured');
    });
});
