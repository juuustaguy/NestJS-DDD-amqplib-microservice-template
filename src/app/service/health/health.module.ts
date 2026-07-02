import { Module } from '@nestjs/common';

import { ConsumerModule } from '@example/app-consumer/consumer.module';

import { HealthController } from '../../controller/health/health.controller';
import { HealthService } from './health.service';

@Module({
    imports: [ConsumerModule],
    controllers: [HealthController],
    providers: [HealthService],
})
export class HealthModule {}
