import { LoggerBackend, LoggerContext } from '../logger';

export type HttpClientRequestInit = Omit<RequestInit, 'method' | 'headers'> & {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    headers?: {
        [headerName: string]: string;
        /* eslint-disable @typescript-eslint/naming-convention */
        Authorization?: string;
        'Idempotence-Key'?: string;
        'Content-Type'?: 'application/json';
        /* eslint-enable @typescript-eslint/naming-convention */
    };
};

export type HttpClientLogger = Pick<LoggerBackend, 'log' | 'error'>;
export type HttpClientFetchResponse<T> = Pick<Response, 'status' | 'headers'> & { body: T };

export class HttpClient {
    constructor(private logger: HttpClientLogger) {
    }

    public async fetch<T>(url: string, init?: HttpClientRequestInit): Promise<HttpClientFetchResponse<T>> {
        const start = new Date();
        const logContext: LoggerContext = {
            requestType: 'outbound_request',
            method: init?.method || 'GET',
            requestUrl: url,
            requestHeaders: init?.headers,
            requestBody: init?.body,
            data: init,
        };
        this.logger.log(`OUTBOUND REQUEST - START`, { ...logContext });
        logContext.requestType = 'outbound_reply';

        try {
            const response = await fetch(url, init);
            const responseText = await response.text();
            let responseData: T;

            try {
                responseData = JSON.parse(responseText) as T;
            } catch {
                responseData = responseText as T;
            }

            logContext.responseCode = response.status;
            logContext.responseBody = responseData;
            logContext.duration = (new Date()).getTime() - start.getTime();
            this.logger.log(`OUTBOUND REQUEST - FINISH`, logContext);

            return {
                body: responseData,
                status: response.status,
                headers: response.headers,
            };
        } catch (e) {
            logContext.error = e as Error;
            logContext.duration = (new Date()).getTime() - start.getTime();
            this.logger.error(`OUTBOUND REQUEST - FAILED`, logContext);
            throw e;
        }
    }

    public async fetchJson<T>(url: string, init?: HttpClientRequestInit): Promise<T> {
        const response = await this.fetch<T>(url, init);
        return response.body;
    }
}
