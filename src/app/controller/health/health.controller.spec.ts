import request from 'supertest';
import { App } from 'supertest/types';

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { HealthService } from '@example/app-service/health/health.service';
import { mockProvider } from '@example/test/test-utils';

import { HealthController } from './health.controller';

describe('HealthController', () => {
    let app: INestApplication<App>;
    let healthService: HealthService;

    beforeEach(async () => {
        const moduleRef: TestingModule = await Test.createTestingModule({
            controllers: [HealthController],
            providers: [
                mockProvider(HealthService, {
                    isReady: jest.fn().mockResolvedValue(true),
                    getHealth: jest.fn().mockResolvedValue({
                        status: 'ok',
                        checks: {
                            database: { status: 'ok', latencyMs: 1 },
                            rabbitmq: { status: 'ok' },
                            consumer: { status: 'ok' },
                        },
                    }),
                }),
            ],
        }).compile();

        healthService = moduleRef.get(HealthService);
        app = moduleRef.createNestApplication(undefined, { logger: false });
        app.setGlobalPrefix('api');
        await app.init();
    });

    it('should return live status', async () => {
        await request(app.getHttpServer())
            .get('/api/health/live')
            .expect(200, { status: 'ok' });
    });

    it('should return ready status when dependencies are healthy', async () => {
        await request(app.getHttpServer())
            .get('/api/health/ready')
            .expect(200, { status: 'ok' });
    });

    it('should return 503 when service is not ready', async () => {
        jest.mocked(healthService.isReady).mockResolvedValueOnce(false);

        await request(app.getHttpServer())
            .get('/api/health/ready')
            .expect(503);
    });

    it('should return full health payload', async () => {
        await request(app.getHttpServer())
            .get('/api/health')
            .expect(200, {
                status: 'ok',
                checks: {
                    database: { status: 'ok', latencyMs: 1 },
                    rabbitmq: { status: 'ok' },
                    consumer: { status: 'ok' },
                },
            });
    });
});
