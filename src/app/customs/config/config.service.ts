import { Inject, Injectable } from '@nestjs/common';

import { Config } from '@example/infrastructure/config/dto/config';
import { Environment } from '@example/environment/interfaces/environment';

import { CONFIG_MODULE_OPTIONS } from './config.module-options';
import type { ConfigModuleOptions } from './config.module-options';

@Injectable()
export class ConfigService {
    public readonly env: Environment;
    public readonly config: Config;

    constructor(@Inject(CONFIG_MODULE_OPTIONS) options: ConfigModuleOptions) {
        this.env = options.environment;
        this.config = options.config;
    }
}
