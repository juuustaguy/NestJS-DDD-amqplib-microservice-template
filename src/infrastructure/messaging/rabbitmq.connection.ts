import { Channel, connect } from 'amqplib';

import { RabbitMqOptions } from '@example/environment/interfaces/rabbit-mq-options';

type AmqpConnection = Awaited<ReturnType<typeof connect>>;

export class RabbitMqConnection {
    private connection: AmqpConnection | null = null;

    constructor(private readonly config: RabbitMqOptions) {}

    public get options(): RabbitMqOptions {
        return this.config;
    }

    public get isEnabled(): boolean {
        return Boolean(this.config.url);
    }

    public async connect(): Promise<AmqpConnection | null> {
        if (!this.config.url) {
            return null;
        }
        if (this.connection) {
            return this.connection;
        }
        this.connection = await connect(this.config.url);
        return this.connection;
    }

    public async createChannel(): Promise<Channel> {
        const connection = await this.connect();
        if (!connection) {
            throw new Error('RabbitMQ URL is not configured');
        }

        return connection.createChannel();
    }

    public async close(): Promise<void> {
        if (this.connection) {
            await this.connection.close();
            this.connection = null;
        }
    }

    /** Check broker availability (for readiness probe). */
    public async ping(): Promise<void> {
        if (!this.config.url) {
            throw new Error('RabbitMQ URL is not configured');
        }

        const channel = await this.createChannel();
        await channel.close();
    }
}
