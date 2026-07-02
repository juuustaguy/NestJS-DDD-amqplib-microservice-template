import { Config } from '@example/infrastructure/config/dto/config';
import { Environment } from '@example/environment/interfaces/environment';

export const CONFIG_MODULE_OPTIONS = 'CONFIG_MODULE_OPTIONS';

export interface ConfigModuleOptions {
    environment: Environment;
    config: Config;
}
