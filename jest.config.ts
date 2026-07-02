import { pathsToModuleNameMapper, TsConfigCompilerOptionsJson } from 'ts-jest';
import type { Config } from '@jest/types';

const { compilerOptions }: { compilerOptions: TsConfigCompilerOptionsJson } = require('./tsconfig.json');

process.env.TZ = 'UTC';
process.env.NODE_ENV = 'test';

const jestConfig: Config.InitialOptions = {
    setupFilesAfterEnv: ['../jest.setup.ts', 'jest-extended/all'],
    moduleFileExtensions: ['js', 'ts'],
    moduleNameMapper: compilerOptions.paths ? pathsToModuleNameMapper(compilerOptions.paths, { prefix: '<rootDir>/' }) : undefined,
    rootDir: 'src',
    testRegex: '.*\\.spec\\.ts$',
    transform: { '^.+\\.(t|j)s$': ['ts-jest', { tsconfig: 'tsconfig.json' }] },
    coverageDirectory: '../coverage',
    testEnvironment: 'node',
    collectCoverageFrom: [
        '<rootDir>/**/**.ts',
        '!<rootDir>/**/index.ts',
        '!<rootDir>/**/**.module.ts',
        '!<rootDir>/migration/**.ts',
        '!<rootDir>/test-helpers/**.ts',
    ],
};

export default jestConfig;
