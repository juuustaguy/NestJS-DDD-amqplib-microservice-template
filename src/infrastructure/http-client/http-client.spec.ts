import { mock } from '@example/test/test-utils';

import { HttpClient, HttpClientLogger, HttpClientRequestInit } from './http-client';

describe('HttpClient', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should be defined', () => {
        expect(new HttpClient(undefined)).toBeDefined();
    });

    describe('HttpClient.fetch', () => {
        it('should handle HTTP failure', async () => {
            const mockFetch = jest.spyOn(global, 'fetch').mockRejectedValue('Http request failed');
            const logger = mock<HttpClientLogger>({ log: jest.fn(), error: jest.fn() });
            const client = new HttpClient(logger);

            const response = client.fetch('test-url');

            await expect(response).rejects.toEqual('Http request failed');

            expect(mockFetch).toHaveBeenCalledExactlyOnceWith('test-url', undefined);

            expect(logger.log).toHaveBeenCalledTimes(1);
            expect(logger.log).toHaveBeenCalledWith('OUTBOUND REQUEST - START', {
                requestType: 'outbound_request',
                method: 'GET',
                requestUrl: 'test-url',
                requestHeaders: undefined,
                requestBody: undefined,
                data: undefined,
            });

            expect(logger.error).toHaveBeenCalledTimes(1);
            expect(logger.error).toHaveBeenCalledWith('OUTBOUND REQUEST - FAILED', {
                requestType: 'outbound_reply',
                method: 'GET',
                requestUrl: 'test-url',
                requestHeaders: undefined,
                requestBody: undefined,
                duration: expect.any(Number) as number,
                error: 'Http request failed',
                data: undefined,
            });
        });

        it('should handle parse JSON failure', async () => {
            const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue(mock<Response>({
                text: jest.fn().mockRejectedValue('Parse JSON failed'),
            }));
            const logger = mock<HttpClientLogger>({ log: jest.fn(), error: jest.fn() });
            const client = new HttpClient(logger);
            const requestInit: HttpClientRequestInit = { method: 'PUT', headers: { test: 'header' }, body: '{"test":"body"}' };

            const response = client.fetch('test-url', requestInit);

            await expect(response).rejects.toEqual('Parse JSON failed');

            expect(mockFetch).toHaveBeenCalledExactlyOnceWith('test-url', requestInit);

            expect(logger.log).toHaveBeenCalledTimes(1);
            expect(logger.log).toHaveBeenCalledWith('OUTBOUND REQUEST - START', {
                requestType: 'outbound_request',
                method: 'PUT',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                data: requestInit,
            });

            expect(logger.error).toHaveBeenCalledTimes(1);
            expect(logger.error).toHaveBeenCalledWith('OUTBOUND REQUEST - FAILED', {
                requestType: 'outbound_reply',
                method: 'PUT',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                duration: expect.any(Number) as number,
                error: 'Parse JSON failed',
                data: requestInit,
            });
        });

        it('should fetch json data', async () => {
            const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue(mock<Response>({
                text: jest.fn().mockResolvedValue({ test: 'value' }),
                status: 200,
                headers: new Headers({ test: 'header' }),
            }));
            const logger = mock<HttpClientLogger>({ log: jest.fn(), error: jest.fn() });
            const client = new HttpClient(logger);
            const requestInit: HttpClientRequestInit = { method: 'POST', headers: { test: 'header' }, body: '{"test":"body"}' };

            const response = await client.fetch('test-url', requestInit);

            expect(response).toEqual({ body: { test: 'value' }, headers: new Headers({ test: 'header' }), status: 200 });
            expect(mockFetch).toHaveBeenCalledExactlyOnceWith('test-url', requestInit);

            expect(logger.log).toHaveBeenCalledTimes(2);
            expect(logger.log).toHaveBeenNthCalledWith(1, 'OUTBOUND REQUEST - START', {
                requestType: 'outbound_request',
                method: 'POST',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                data: requestInit,
            });
            expect(logger.log).toHaveBeenNthCalledWith(2, 'OUTBOUND REQUEST - FINISH', {
                requestType: 'outbound_reply',
                method: 'POST',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                responseBody: { test: 'value' },
                duration: expect.any(Number) as number,
                data: requestInit,
                responseCode: 200,
            });

            expect(logger.error).not.toHaveBeenCalled();
        });

        it('should fetch XML data', async () => {
            const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue(mock<Response>({
                text: jest.fn().mockResolvedValue('<?xml version="1.0" encoding="UTF-8"?><response>test</response>'),
                status: 200,
                headers: new Headers({ test: 'header' }),
            }));
            const logger = mock<HttpClientLogger>({ log: jest.fn(), error: jest.fn() });
            const client = new HttpClient(logger);
            const requestInit: HttpClientRequestInit = { method: 'POST', headers: { test: 'header' }, body: '{"test":"body"}' };

            const response = await client.fetch('test-url', requestInit);

            expect(response).toEqual({
                body: '<?xml version="1.0" encoding="UTF-8"?><response>test</response>',
                headers: new Headers({ test: 'header' }), status: 200,
            });
            expect(mockFetch).toHaveBeenCalledExactlyOnceWith('test-url', requestInit);

            expect(logger.log).toHaveBeenCalledTimes(2);
            expect(logger.log).toHaveBeenNthCalledWith(1, 'OUTBOUND REQUEST - START', {
                requestType: 'outbound_request',
                method: 'POST',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                data: requestInit,
            });
            expect(logger.log).toHaveBeenNthCalledWith(2, 'OUTBOUND REQUEST - FINISH', {
                requestType: 'outbound_reply',
                method: 'POST',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                responseBody: '<?xml version="1.0" encoding="UTF-8"?><response>test</response>',
                duration: expect.any(Number) as number,
                data: requestInit,
                responseCode: 200,
            });

            expect(logger.error).not.toHaveBeenCalled();
        });
    });

    describe('HttpClient.fetchJson', () => {
        it('should handle HTTP failure', async () => {
            const mockFetch = jest.spyOn(global, 'fetch').mockRejectedValue('Http request failed');
            const logger = mock<HttpClientLogger>({ log: jest.fn(), error: jest.fn() });
            const client = new HttpClient(logger);

            const response = client.fetchJson('test-url');

            await expect(response).rejects.toEqual('Http request failed');

            expect(mockFetch).toHaveBeenCalledExactlyOnceWith('test-url', undefined);

            expect(logger.log).toHaveBeenCalledTimes(1);
            expect(logger.log).toHaveBeenCalledWith('OUTBOUND REQUEST - START', {
                requestType: 'outbound_request',
                method: 'GET',
                requestUrl: 'test-url',
                requestHeaders: undefined,
                requestBody: undefined,
                data: undefined,
            });

            expect(logger.error).toHaveBeenCalledTimes(1);
            expect(logger.error).toHaveBeenCalledWith('OUTBOUND REQUEST - FAILED', {
                requestType: 'outbound_reply',
                method: 'GET',
                requestUrl: 'test-url',
                requestHeaders: undefined,
                requestBody: undefined,
                duration: expect.any(Number) as number,
                error: 'Http request failed',
                data: undefined,
            });
        });

        it('should handle parse JSON failure', async () => {
            const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue(mock<Response>({
                text: jest.fn().mockRejectedValue('Parse JSON failed'),
            }));
            const logger = mock<HttpClientLogger>({ log: jest.fn(), error: jest.fn() });
            const client = new HttpClient(logger);
            const requestInit: HttpClientRequestInit = { method: 'PUT', headers: { test: 'header' }, body: '{"test":"body"}' };

            const response = client.fetchJson('test-url', requestInit);

            await expect(response).rejects.toEqual('Parse JSON failed');

            expect(mockFetch).toHaveBeenCalledExactlyOnceWith('test-url', requestInit);

            expect(logger.log).toHaveBeenCalledTimes(1);
            expect(logger.log).toHaveBeenCalledWith('OUTBOUND REQUEST - START', {
                requestType: 'outbound_request',
                method: 'PUT',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                data: requestInit,
            });

            expect(logger.error).toHaveBeenCalledTimes(1);
            expect(logger.error).toHaveBeenCalledWith('OUTBOUND REQUEST - FAILED', {
                requestType: 'outbound_reply',
                method: 'PUT',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                duration: expect.any(Number) as number,
                error: 'Parse JSON failed',
                data: requestInit,
            });
        });

        it('should fetch json data', async () => {
            const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue(mock<Response>({
                text: jest.fn().mockResolvedValue({ test: 'value' }),
            }));
            const logger = mock<HttpClientLogger>({ log: jest.fn(), error: jest.fn() });
            const client = new HttpClient(logger);
            const requestInit: HttpClientRequestInit = { method: 'POST', headers: { test: 'header' }, body: '{"test":"body"}' };

            const response = await client.fetchJson('test-url', requestInit);

            expect(response).toEqual({ test: 'value' });

            expect(mockFetch).toHaveBeenCalledExactlyOnceWith('test-url', requestInit);

            expect(logger.log).toHaveBeenCalledTimes(2);
            expect(logger.log).toHaveBeenNthCalledWith(1, 'OUTBOUND REQUEST - START', {
                requestType: 'outbound_request',
                method: 'POST',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                data: requestInit,
            });
            expect(logger.log).toHaveBeenNthCalledWith(2, 'OUTBOUND REQUEST - FINISH', {
                requestType: 'outbound_reply',
                method: 'POST',
                requestUrl: 'test-url',
                requestHeaders: { test: 'header' },
                requestBody: '{"test":"body"}',
                responseBody: { test: 'value' },
                duration: expect.any(Number) as number,
                data: requestInit,
            });

            expect(logger.error).not.toHaveBeenCalled();
        });
    });
});
