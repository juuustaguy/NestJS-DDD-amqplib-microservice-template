import { LogLevel } from '../log-level';

import { ConsoleLoggerTransport } from './console-logger-transport';

/* eslint-disable no-console */
describe('ConsoleLoggerTransport', () => {
    let loggerConsole: ConsoleLoggerTransport;

    beforeEach(() => {
        loggerConsole = new ConsoleLoggerTransport();
    });

    it('should call console.log()', () => {
        jest.spyOn(console, 'log').mockImplementation();
        expect(console.log).not.toHaveBeenCalled();
        loggerConsole.log(LogLevel.log, 'test log', { test: 'log' });
        expect(console.log).toHaveBeenCalledExactlyOnceWith('test log', { test: 'log' });
    });

    it('should call console.info()', () => {
        jest.spyOn(console, 'info').mockImplementation();
        expect(console.info).not.toHaveBeenCalled();
        loggerConsole.log(LogLevel.info, 'test info', { test: 'info' });
        expect(console.info).toHaveBeenCalledExactlyOnceWith('test info', { test: 'info' });
    });

    it('should call console.warn()', () => {
        jest.spyOn(console, 'warn').mockImplementation();
        expect(console.warn).not.toHaveBeenCalled();
        loggerConsole.log(LogLevel.warn, 'test warn', { test: 'warn' });
        expect(console.warn).toHaveBeenCalledExactlyOnceWith('test warn', { test: 'warn' });
    });

    it('should call console.error()', () => {
        jest.spyOn(console, 'error').mockImplementation();
        expect(console.error).not.toHaveBeenCalled();
        loggerConsole.log(LogLevel.error, 'test error', { test: 'error' });
        expect(console.error).toHaveBeenCalledExactlyOnceWith('test error', { test: 'error' });
    });
});
