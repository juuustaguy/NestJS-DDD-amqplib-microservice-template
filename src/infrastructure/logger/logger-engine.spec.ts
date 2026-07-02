import { LoggerEngine } from './logger-engine';
import { LoggerTransport } from './interfaces/logger-transport';
import { LogLevel } from './log-level';

/* eslint-disable @typescript-eslint/naming-convention */
describe('LoggerEngine', () => {
    let logger: LoggerEngine<unknown>;
    let mockTransport: LoggerTransport;
    let mockTransportArgs: [level: LogLevel, message: string, context: unknown];

    beforeAll(() => {
        jest.spyOn(console, 'error').mockImplementation(); // suppress console output during tests
    });

    beforeEach(() => {
        mockTransport = { log: jest.fn((...args) => mockTransportArgs = args) };
        logger = new LoggerEngine();
        logger.addTransport(mockTransport);
    });

    it('should be created', () => {
        expect(logger).toBeTruthy();
    });

    it('should use log', () => {
        expect(mockTransport.log).not.toHaveBeenCalled();
        logger.log('test log', { method: 'log' });
        expect(mockTransport.log).toHaveBeenCalledExactlyOnceWith(LogLevel.log, 'test log', { method: 'log' });
    });

    it('should use info', () => {
        expect(mockTransport.log).not.toHaveBeenCalled();
        logger.info('test info', { method: 'info' });
        expect(mockTransport.log).toHaveBeenCalledExactlyOnceWith(LogLevel.info, 'test info', { method: 'info' });
    });

    it('should use warn', () => {
        expect(mockTransport.log).not.toHaveBeenCalled();
        logger.warn('test warn', { method: 'warn' });
        expect(mockTransport.log).toHaveBeenCalledExactlyOnceWith(LogLevel.warn, 'test warn', { method: 'warn' });
    });

    it('should use error', () => {
        expect(mockTransport.log).not.toHaveBeenCalled();
        logger.error('test error', { method: 'error' });
        expect(mockTransport.log).toHaveBeenCalledExactlyOnceWith(LogLevel.error, 'test error', { method: 'error' });
    });

    it('should not fail when a transport trows an error', () => {
        mockTransport.log = jest.fn(() => {
            throw new Error('log exception');
        });
        expect(() => logger.log('test')).not.toThrow();
    });

    describe('should clear sensitive data', () => {
        it('for keys: password, secret, apikey, api-key, keyapi, key-api', () => {
            // noinspection SpellCheckingInspection
            expect(mockTransport.log).not.toHaveBeenCalled();
            // noinspection SpellCheckingInspection
            logger.log('test hide pass', {
                test: 'TestString',
                password: 'SecretString',
                secret: 'SecretString',
                apikey: 'SecretString',
                keyapi: 'SecretString',
                'api-key': 'SecretString',
                'key-api': 'SecretString',
            });
            expect(mockTransport.log).toHaveBeenCalledTimes(1);
            // noinspection SpellCheckingInspection
            expect(mockTransport.log).toHaveBeenCalledWith(LogLevel.log, 'test hide pass', {
                test: 'TestString',
                password: '***g',
                secret: '***g',
                apikey: '***g',
                keyapi: '***g',
                'api-key': '***g',
                'key-api': '***g',
            });
        });

        it('for keys that contain a specific word like `secret`', () => {
            expect(mockTransport.log).not.toHaveBeenCalled();
            logger.log('test hide pass', {
                test: 'TestString',
                apiSecret: 'SecretString',
                secretKey: 'SecretString',
                apiSecretKey: 'SecretString',
                'api-secret': 'SecretString',
                'secret-key': 'SecretString',
                'api-secret-key': 'SecretString',
            });
            expect(mockTransport.log).toHaveBeenCalledTimes(1);
            expect(mockTransport.log).toHaveBeenCalledWith(LogLevel.log, 'test hide pass', {
                test: 'TestString',
                apiSecret: '***g',
                secretKey: '***g',
                apiSecretKey: '***g',
                'api-secret': '***g',
                'secret-key': '***g',
                'api-secret-key': '***g',
            });
        });

        it('in an array of objects', () => {
            expect(mockTransport.log).not.toHaveBeenCalled();
            logger.log('test hide pass',
                [{ test: 'TestString' }, { secret: 'SecretString' }, { password: 'SecretString' }] as unknown
            );
            expect(mockTransport.log).toHaveBeenCalledTimes(1);
            expect(mockTransport.log).toHaveBeenCalledWith(LogLevel.log, 'test hide pass',
                [{ test: 'TestString' }, { secret: '***g' }, { password: '***g' }]
            );
        });

        it('in a nested objects and arrays', () => {
            expect(mockTransport.log).not.toHaveBeenCalled();
            logger.log('test hide pass', {
                test: 'error', secret: 'asd123',
                level2: {
                    test: 'error', secret: 'mn34b523', level3: { test: 'error', secret: '456cdf', level4: { test: 'error', secret: '789edc' } },
                    nestedArray: [
                        { test: 'error', secret: '456cdf', level4: { test: 'error', secret: '789edc' } },
                        { test: 'error', secret: '456cdf', level4: { test: 'error', secret: '789edc' } },
                    ],
                },
            });
            expect(mockTransport.log).toHaveBeenCalledTimes(1);
            expect(mockTransport.log).toHaveBeenCalledWith(LogLevel.log, 'test hide pass', {
                test: 'error', secret: '***3',
                level2: {
                    test: 'error', secret: '***3', level3: { test: 'error', secret: '***f', level4: { test: 'error', secret: '***c' } },
                    nestedArray: [
                        { test: 'error', secret: '***f', level4: { test: 'error', secret: '***c' } },
                        { test: 'error', secret: '***f', level4: { test: 'error', secret: '***c' } },
                    ],
                },
            });
        });

        it('should not fail with cycling linked objects', () => {
            const obj1: Record<string, unknown> = { secret: 'secret', linkToObj2: undefined };
            const testNullValue: unknown = null;
            const obj2: Record<string, unknown> = { secret: 'secret', linkToObj1: obj1, nullProp: testNullValue };
            obj1.linkToObj2 = obj2;
            const testObj = { obj1, obj2, array: [obj1, obj2] };
            logger.log('test', testObj);
            expect(mockTransport.log).toHaveBeenCalledTimes(1);
            expect(mockTransport.log).toHaveBeenCalledWith(LogLevel.log, 'test', {
                obj1: {
                    secret: '***t',
                    linkToObj2: { secret: '***t', linkToObj1: '[~cycled link]', nullProp: testNullValue },
                },
                obj2: '[~cycled link]',
                array: [
                    { secret: '***t', linkToObj2: '[~cycled link]' },
                    { secret: '***t', linkToObj1: '[~cycled link]', nullProp: testNullValue },
                ],
            });
        });

        it('should be readable error', () => {
            const error = new TypeError('test message');
            logger.log('test', error);
            expect(mockTransport.log).toHaveBeenCalledTimes(1);
            expect(mockTransportArgs[1]).toEqual('test');
            expect(mockTransportArgs[2]).toEqual({ message: 'test message', stack: expect.any(String) as string });
        });
    });
});
