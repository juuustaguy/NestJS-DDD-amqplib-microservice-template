import { DynamicModule, Module } from '@nestjs/common';

import { ModuleAsyncOptions } from '@example/app-core';

import { LoggerService } from './logger.service';
import { ContextTracingService } from './context-tracing.service';
import { LOGGER_MODULE_OPTIONS, LoggerModuleOptions } from './logger.module-options';

@Module({})
export class LoggerModule {
    public static forRootAsync(options: ModuleAsyncOptions<LoggerModuleOptions>): DynamicModule {
        return {
            module: LoggerModule,
            global: true,
            providers: [
                { provide: LOGGER_MODULE_OPTIONS, ...options },
                LoggerService,
                ContextTracingService,
            ],
            exports: [LoggerService],
        };
    }
}
