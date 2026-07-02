import { LogLevel } from '../log-level';

import { GelfLoggerTransport } from './gelf-logger-transport';

/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-console */
describe('GelfLoggerTransport', () => {
    let mockFetch: jest.SpyInstance;
    let loggerHttp: GelfLoggerTransport;

    beforeAll(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2020-08-25T19:50:57.982Z'));

        loggerHttp = new GelfLoggerTransport('http://test.com/logger', { host: 'test.domain' });

        mockFetch = jest.spyOn(global, 'fetch').mockRejectedValue('Http request failed');
        jest.spyOn(console, 'warn').mockImplementation();
    });

    afterEach(() => jest.clearAllMocks());

    it('should send a request', () => {
        const testError = new Error('test error message');
        loggerHttp.log(LogLevel.log, 'test message', { method: 'testMethod', data: { test: 'value' }, error: testError });

        expect(console.warn).not.toHaveBeenCalled();
        expect(mockFetch).toHaveBeenCalledTimes(1);
        expect(mockFetch).toHaveBeenCalledWith('http://test.com/logger', {
            method: 'POST',
            body: JSON.stringify({
                version: '1.1',
                host: 'test.domain',
                short_message: 'test message',
                timestamp: 1598385057.982,
                level: 'log',

                _duration: undefined,
                _controller: undefined,
                _method: 'testMethod',
                _originalUrl: undefined,
                _requestUrl: undefined,
                _requestBody: undefined,
                _requestQuery: undefined,
                _requestHeaders: undefined,
                _requestUser: undefined,
                _responseCode: undefined,
                _responseBody: undefined,
                _data: { test: 'value' },
                _error: testError,

                full_message: testError.stack,
            }),
        });
    });

    it('should pass error as a text', () => {
        const testError = 'test error message';
        loggerHttp.log(LogLevel.log, 'test message', { method: 'testMethod', data: { test: 'value' }, error: testError });

        expect(console.warn).not.toHaveBeenCalled();
        expect(mockFetch).toHaveBeenCalledTimes(1);
        expect(mockFetch).toHaveBeenCalledWith('http://test.com/logger', {
            method: 'POST',
            body: JSON.stringify({
                version: '1.1',
                host: 'test.domain',
                short_message: 'test message',
                timestamp: 1598385057.982,
                level: 'log',

                _duration: undefined,
                _controller: undefined,
                _method: 'testMethod',
                _originalUrl: undefined,
                _requestUrl: undefined,
                _requestBody: undefined,
                _requestQuery: undefined,
                _requestHeaders: undefined,
                _requestUser: undefined,
                _responseCode: undefined,
                _responseBody: undefined,
                _data: { test: 'value' },
                _error: 'test error message',

                full_message: testError,
            }),
        });
    });

    it('should handle errors asynchronously', async () => {
        // Arrange
        const testError = new Error('test error message');
        const mockRejection = Promise.reject(testError);
        mockFetch.mockReturnValue(mockRejection);

        // Act
        loggerHttp.log(LogLevel.log, 'test message', { method: 'testMethod', data: { test: 'loggerTransportHttp' } });

        // Assert
        expect(console.warn).not.toHaveBeenCalled();

        // Act
        await mockRejection.catch<void>(() => undefined);

        // Assert
        expect(console.warn).toHaveBeenCalledExactlyOnceWith('GelfLoggerTransport', 'http://test.com/logger', testError);
    });
});
