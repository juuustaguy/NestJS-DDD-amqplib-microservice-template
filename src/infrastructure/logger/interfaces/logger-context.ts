export interface LoggerContext {
    error?: Error | string;

    requestType?: 'inbound_request' | 'inbound_reply' | 'outbound_request' | 'outbound_reply';
    duration?: number;
    controller?: string;
    method?: string;
    originalUrl?: string;
    requestUrl?: string;
    requestBody?: unknown;
    requestQuery?: unknown;
    requestHeaders?: { [headerName: string]: string | string[] };
    requestUser?: { userId: number; userFIO: string; email: string };
    responseCode?: number;
    responseBody?: unknown;

    data?: object;
}
