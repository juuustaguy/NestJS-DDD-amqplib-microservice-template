import { LoggerTransport } from '@example/infrastructure/logger';

export const LOGGER_MODULE_OPTIONS = 'LOGGER_MODULE_OPTIONS';

export interface LoggerModuleOptions {
    transports: LoggerTransport[];
}
