import { DataSource } from 'typeorm';

import { Inject, Injectable } from '@nestjs/common';

import { RabbitMqCommandsConsumer } from '@example/infrastructure/messaging/rabbitmq-commands.consumer';
import { RABBITMQ_CONNECTION } from '@example/infrastructure/messaging/rabbitmq.module';
import { RabbitMqConnection } from '@example/infrastructure/messaging/rabbitmq.connection';
import { HealthCheckResponse, HealthDependencyCheck } from '@example/sharable';

@Injectable()
export class HealthService {
    constructor(
        private readonly dataSource: DataSource,
        @Inject(RABBITMQ_CONNECTION) private readonly rabbitMqConnection: RabbitMqConnection,
        private readonly rabbitMqCommandsConsumer: RabbitMqCommandsConsumer
    ) {}

    public async getHealth(): Promise<HealthCheckResponse> {
        const [database, rabbitmq, consumer] = await Promise.all([
            this.checkDatabase(),
            this.checkRabbitMq(),
            this.checkConsumer(),
        ]);

        const status = database.status === 'fail' || rabbitmq.status === 'fail' || consumer.status === 'fail'
            ? 'fail'
            : 'ok';

        return {
            status,
            checks: {
                database,
                rabbitmq,
                consumer,
            },
        };
    }

    public async isReady(): Promise<boolean> {
        const health = await this.getHealth();

        return health.checks.database.status === 'ok'
            && health.checks.rabbitmq.status === 'ok'
            && health.checks.consumer.status === 'ok';
    }

    private async checkDatabase(): Promise<HealthDependencyCheck> {
        const startedAt = Date.now();

        try {
            await this.dataSource.query('SELECT 1');

            return {
                status: 'ok',
                latencyMs: Date.now() - startedAt,
            };
        } catch (error: unknown) {
            return {
                status: 'fail',
                latencyMs: Date.now() - startedAt,
                error: this.formatError(error),
            };
        }
    }

    private async checkRabbitMq(): Promise<HealthDependencyCheck> {
        if (!this.rabbitMqConnection.isEnabled) {
            return { status: 'disabled' };
        }

        try {
            await this.rabbitMqConnection.ping();

            return { status: 'ok' };
        } catch (error: unknown) {
            return {
                status: 'fail',
                error: this.formatError(error),
            };
        }
    }

    private checkConsumer(): Promise<HealthDependencyCheck> {
        if (!this.rabbitMqConnection.isEnabled) {
            return Promise.resolve({ status: 'disabled' });
        }

        if (!this.rabbitMqCommandsConsumer.isListening) {
            return Promise.resolve({
                status: 'fail',
                error: 'RabbitMQ command consumer is not listening',
            });
        }

        return Promise.resolve({ status: 'ok' });
    }

    private formatError(error: unknown): string {
        return error instanceof Error ? error.message : String(error);
    }
}
