import { pathsToModuleNameMapper, TsConfigCompilerOptionsJson } from 'ts-jest';
import type { Config } from '@jest/types';

const { compilerOptions }: { compilerOptions: TsConfigCompilerOptionsJson } = require('../tsconfig.json');

process.env.TZ = 'UTC';
process.env.NODE_ENV = 'test';

const jestConfig: Config.InitialOptions = {
    moduleFileExtensions: ['js', 'json', 'ts'],
    rootDir: '.',
    testEnvironment: 'node',
    testRegex: '.e2e-spec.ts$',
    transform: { '^.+\\.(t|j)s$': 'ts-jest' },
    moduleNameMapper: compilerOptions.paths ? pathsToModuleNameMapper(compilerOptions.paths, { prefix: '<rootDir>/../src/' }) : undefined,
};

export default jestConfig;
