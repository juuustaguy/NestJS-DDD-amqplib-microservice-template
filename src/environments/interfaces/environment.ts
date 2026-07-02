import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

import { RabbitMqOptions } from './rabbit-mq-options';

export interface Environment {
    connectionOptions: PostgresConnectionOptions;
    rabbitMqOptions: RabbitMqOptions;
    testMode: boolean;
    httpPort: number;
    httpLoggerUrl: string | null;
    consoleLoggerEnable: boolean;
}
