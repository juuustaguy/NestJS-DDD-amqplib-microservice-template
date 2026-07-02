import { ValidateNested } from 'class-validator';

import { ConfigApplication } from './config-application';

export class Config {
    @ValidateNested()
    public readonly application: ConfigApplication;

    constructor(data?: Partial<Config>) {
        this.application = new ConfigApplication(data?.application);
    }
}
