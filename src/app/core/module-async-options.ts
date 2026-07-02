import { FactoryProvider } from '@nestjs/common';

export type ModuleAsyncOptions<Options> = Pick<FactoryProvider<Options>, 'inject' | 'useFactory'>;
