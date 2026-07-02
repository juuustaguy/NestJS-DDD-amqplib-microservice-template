import { DynamicModule, Module, ValueProvider } from '@nestjs/common';

import { environment, environmentTest } from '@example/environment/environment';
import { config } from '@example/infrastructure/config/config';

import { ConfigService } from './config.service';
import { CONFIG_MODULE_OPTIONS, ConfigModuleOptions } from './config.module-options';

@Module({})
export class ConfigModule {
    public static register(): DynamicModule {
        const optionsProvider: ValueProvider<ConfigModuleOptions> = {
            provide: CONFIG_MODULE_OPTIONS,
            useValue: {
                environment: process.env.NODE_ENV === 'test' ? environmentTest : environment,
                config,
            },
        };
        return {
            global: true,
            module: ConfigModule,
            providers: [ConfigService, optionsProvider],
            exports: [ConfigService],
        };
    }
}
