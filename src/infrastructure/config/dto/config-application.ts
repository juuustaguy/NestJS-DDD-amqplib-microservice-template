import { IsOptional, IsString } from 'class-validator';

export class ConfigApplication {
    @IsOptional()
    @IsString()
    public readonly httpLoggerUrl: string | null;

    constructor(data?: Partial<ConfigApplication>) {
        this.httpLoggerUrl = data?.httpLoggerUrl ?? null;
    }
}
