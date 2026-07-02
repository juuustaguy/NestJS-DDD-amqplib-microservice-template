export type HealthCheckStatus = 'ok' | 'fail' | 'disabled';

export interface HealthDependencyCheck {
    status: HealthCheckStatus;
    latencyMs?: number;
    error?: string;
}

export interface HealthCheckResponse {
    status: 'ok' | 'fail';
    checks: {
        database: HealthDependencyCheck;
        rabbitmq: HealthDependencyCheck;
        consumer: HealthDependencyCheck;
    };
}
