import { mock } from '@example/test/test-utils';

import { LoggerWithTracing } from './logger-with-tracing';
import { ContextTracing } from './context-tracing/context-tracing';
import { LoggerTransport } from './interfaces/logger-transport';
import { Logger } from './interfaces/logger';

describe('LoggerWithTracing', () => {
    it('should be defined', () => {
        expect(new LoggerWithTracing(undefined)).toBeDefined();
    });

    describe.each(['log', 'info', 'warn', 'error'] as (keyof Logger<unknown>)[])('logging with traces by %s', (method: keyof Logger<unknown>) => {
        let logger: LoggerWithTracing;
        let contextTracing: jest.Mocked<ContextTracing>;
        let transport: LoggerTransport;

        beforeEach(() => {
            contextTracing = mock<jest.Mocked<ContextTracing>>({ getStore: jest.fn() });
            transport = mock<LoggerTransport>({ log: jest.fn() });

            logger = new LoggerWithTracing(contextTracing);
            logger.addTransport(transport);
        });

        it('should log when context=no trace=no', () => {
            contextTracing.getStore.mockReturnValue(undefined);
            logger[method]('test log');

            expect(transport.log).toHaveBeenCalledExactlyOnceWith(method, 'test log', undefined);
        });

        it('should log when context=no trace=yes', () => {
            contextTracing.getStore.mockReturnValue({ traceId: 'test-id' });
            logger[method]('test log');

            expect(transport.log).toHaveBeenCalledExactlyOnceWith(method, 'test log', { traceId: 'test-id' });
        });

        it('should log when context=yes trace=no', () => {
            contextTracing.getStore.mockReturnValue(undefined);
            logger[method]('test log', { data: { test: 'value' } });

            expect(transport.log).toHaveBeenCalledExactlyOnceWith(method, 'test log', { data: { test: 'value' } });
        });

        it('should log when context=yes trace=yes', () => {
            contextTracing.getStore.mockReturnValue({ traceId: 'test-id' });
            logger[method]('test log', { data: { test: 'value' } });

            expect(transport.log).toHaveBeenCalledExactlyOnceWith(method, 'test log', { traceId: 'test-id', data: { test: 'value' } });
        });
    });
});
