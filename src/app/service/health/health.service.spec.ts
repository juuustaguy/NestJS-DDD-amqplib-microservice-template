import { DataSource } from 'typeorm';

import { Test, TestingModule } from '@nestjs/testing';

import { RabbitMqCommandsConsumer } from '@example/infrastructure/messaging/rabbitmq-commands.consumer';
import { RABBITMQ_CONNECTION } from '@example/infrastructure/messaging/rabbitmq.module';
import { RabbitMqConnection } from '@example/infrastructure/messaging/rabbitmq.connection';
import { mockDataSource } from '@example/test/mock-data-source';
import { mock, mockProvider } from '@example/test/test-utils';

import { HealthService } from './health.service';

describe('HealthService', () => {
    let service: HealthService;
    let dataSource: DataSource;
    let rabbitMqConnection: RabbitMqConnection;
    let isListening = true;

    beforeEach(async () => {
        isListening = true;

        rabbitMqConnection = mock<RabbitMqConnection>({
            isEnabled: true,
            ping: jest.fn().mockResolvedValue(undefined),
        });
        const rabbitMqCommandsConsumer = mock<RabbitMqCommandsConsumer>({
            get isListening() {
                return isListening;
            },
        });

        const moduleRef: TestingModule = await Test.createTestingModule({
            providers: [
                HealthService,
                mockDataSource,
                { provide: RABBITMQ_CONNECTION, useValue: rabbitMqConnection },
                mockProvider(RabbitMqCommandsConsumer, rabbitMqCommandsConsumer),
            ],
        }).compile();

        service = moduleRef.get(HealthService);
        dataSource = moduleRef.get(DataSource);
        Object.assign(dataSource, {
            query: jest.fn().mockResolvedValue(undefined),
        });
    });

    it('should report ok when dependencies are healthy', async () => {
        const health = await service.getHealth();

        expect(health).toEqual({
            status: 'ok',
            checks: {
                database: {
                    status: 'ok',
                    latencyMs: expect.any(Number) as number,
                },
                rabbitmq: { status: 'ok' },
                consumer: { status: 'ok' },
            },
        });
    });

    it('should report ready when dependencies are healthy', async () => {
        await expect(service.isReady()).resolves.toBe(true);
    });

    it('should report not ready when database is unavailable', async () => {
        jest.mocked(dataSource.query as jest.Mock).mockRejectedValueOnce(new Error('connection refused'));

        await expect(service.isReady()).resolves.toBe(false);
    });

    it('should report not ready when consumer is not listening', async () => {
        isListening = false;

        await expect(service.isReady()).resolves.toBe(false);
    });
});
