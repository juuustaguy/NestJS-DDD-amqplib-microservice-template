import { Controller, Get, HttpCode, ServiceUnavailableException } from '@nestjs/common';

import { HealthService } from '@example/app-service/health/health.service';
import { HealthCheckResponse } from '@example/sharable';

@Controller('health')
export class HealthController {
    constructor(private readonly healthService: HealthService) {}

    /** Liveness: process is running (for k8s livenessProbe). */
    @Get('live')
    @HttpCode(200)
    public live(): { status: 'ok' } {
        return { status: 'ok' };
    }

    /** Readiness: DB + RabbitMQ + consumer ready to accept traffic. */
    @Get('ready')
    @HttpCode(200)
    public async ready(): Promise<{ status: 'ok' }> {
        if (!await this.healthService.isReady()) {
            throw new ServiceUnavailableException('Service is not ready');
        }

        return { status: 'ok' };
    }

    /** Full dependency status (for monitoring). */
    @Get()
    @HttpCode(200)
    public async getHealth(): Promise<HealthCheckResponse> {
        const health = await this.healthService.getHealth();

        if (health.status === 'fail') {
            throw new ServiceUnavailableException(health);
        }

        return health;
    }
}
