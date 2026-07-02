import { merge } from 'lodash';

import { CustomNamingStrategy } from '@example/infrastructure/db-postgres/entity/utils/custom-naming-strategy';
import { config } from '@example/infrastructure/config/config';

import { Environment } from './interfaces/environment';

const isJsBuild = __filename.endsWith('.js');

export const environment: Environment = {
    testMode: false,
    connectionOptions: {
        type: 'postgres',
        host: process.env.EXAMPLE_SERVICE_DB_HOST || 'localhost',
        port: Number(process.env.EXAMPLE_SERVICE_DB_PORT) || 5436,
        database: process.env.EXAMPLE_SERVICE_DB_NAME || 'example-service-development',
        username: process.env.EXAMPLE_SERVICE_DB_USER || 'example-service-development',
        password: process.env.EXAMPLE_SERVICE_DB_PASSWORD || 'development',
        synchronize: false,
        logging: ['error', 'warn'],
        maxQueryExecutionTime: 10000,
        namingStrategy: new CustomNamingStrategy(),
        entities: [isJsBuild ? 'dist/infrastructure/db-postgres/entity/**/*.js' : 'src/infrastructure/db-postgres/entity/**/!(*.spec.ts)'],
        migrationsTableName: 'migrations',
        migrations: [isJsBuild ? 'dist/migration/*.js' : 'src/migration/*.ts'],
    },
    rabbitMqOptions: {
        url: buildRabbitMqUrl(),
        commandsExchange: process.env.EXAMPLE_SERVICE_RABBITMQ_COMMANDS_EXCHANGE || 'example.commands.v1',
        eventsExchange: process.env.EXAMPLE_SERVICE_RABBITMQ_EVENTS_EXCHANGE || 'example.events.v1',
        commandsQueue: process.env.EXAMPLE_SERVICE_RABBITMQ_COMMANDS_QUEUE || 'example-service.commands',
    },
    httpPort: Number(process.env.EXAMPLE_SERVICE_HTTP_PORT || process.env.EXAMPLE_SERVICE_PORT) || 3006,
    httpLoggerUrl: config.application.httpLoggerUrl,
    consoleLoggerEnable: process.env.EXAMPLE_SERVICE_CONSOLE_LOGGER_ENABLE === '1'
        || process.env.EXAMPLE_SERVICE_CONSOLE_LOGGER_ENABLE === 'true',
};

export const environmentTest: Environment = merge({}, environment, {
    testMode: true,
    connectionOptions: {
        database: 'example-service-test',
        username: 'example-service-test',
        password: 'test',
        logging: false,
    },
    rabbitMqOptions: {
        url: null,
        commandsExchange: 'example.commands.v1',
        eventsExchange: 'example.events.v1',
        commandsQueue: 'example-service.commands',
    },
} as unknown as Environment);

function buildRabbitMqUrl(): string | null {
    const explicitUrl = process.env.EXAMPLE_SERVICE_RABBITMQ_URL;

    if (explicitUrl === '') {
        return null;
    }
    if (explicitUrl) {
        return explicitUrl;
    }

    if (process.env.EXAMPLE_SERVICE_RABBITMQ_ENABLED === '0'
        || process.env.EXAMPLE_SERVICE_RABBITMQ_ENABLED === 'false') {
        return null;
    }

    const host = process.env.EXAMPLE_SERVICE_RABBITMQ_HOST || '127.0.0.1';
    const port = Number(process.env.EXAMPLE_SERVICE_RABBITMQ_PORT) || 5672;
    const user = process.env.EXAMPLE_SERVICE_RABBITMQ_USER || 'guest';
    const password = process.env.EXAMPLE_SERVICE_RABBITMQ_PASSWORD || 'guest';
    const vhost = process.env.EXAMPLE_SERVICE_RABBITMQ_VHOST || '/';
    const pathname = vhost.startsWith('/') ? vhost : `/${vhost}`;

    return `amqp://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}${pathname}`;
}
