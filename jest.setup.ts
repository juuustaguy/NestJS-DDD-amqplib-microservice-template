import type { Config } from './src/infrastructure/config/dto/config';

jest.setTimeout(10000);

jest.mock('@example/infrastructure/config/config', () => ({
    config: {
        application: {
            httpLoggerUrl: null,
        },
    } satisfies Config,
}));
