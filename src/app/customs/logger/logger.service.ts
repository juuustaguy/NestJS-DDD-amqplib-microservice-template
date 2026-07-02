import { Inject, Injectable } from '@nestjs/common';

import { LoggerBackend, LoggerContext, LoggerWithTracing } from '@example/infrastructure/logger';

import { LOGGER_MODULE_OPTIONS } from './logger.module-options';
import type { LoggerModuleOptions } from './logger.module-options';
import { ContextTracingService } from './context-tracing.service';

@Injectable()
export class LoggerService implements LoggerBackend {
    private readonly logger: LoggerBackend;

    constructor(@Inject(LOGGER_MODULE_OPTIONS) options: LoggerModuleOptions, contextTracingService: ContextTracingService) {
        const logger = new LoggerWithTracing(contextTracingService);
        options.transports.forEach(transport => logger.addTransport(transport));
        this.logger = logger;
        this.log('LoggerService - created');
    }

    public log(message: string, context?: LoggerContext): void {
        this.logger.log(message, context);
    }

    public info(message: string, context?: LoggerContext): void {
        this.logger.info(message, context);
    }

    public warn(message: string, context?: LoggerContext): void {
        this.logger.warn(message, context);
    }

    public error(message: string, context?: LoggerContext): void {
        this.logger.error(message, context);
    }
}
