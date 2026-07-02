import { LogLevel } from '../log-level';
import { ContextStore } from '../context-tracing/context-tracing';
import { LoggerContext } from '../interfaces/logger-context';
import { LoggerTransport } from '../interfaces/logger-transport';

import { gelfTruncateFieldOverLimit } from './gelf-truncate-field-over-limit';

/**
 * @see https://docs.graylog.org/en/3.3/pages/gelf.html?highlight=gelf#gelf-payload-specification
 */
export interface GelfPayload {
    /** GELF spec version – “1.1”; MUST be set by client library. */
    version: string;

    /** The name of the host, source or application that sent this message; MUST be set by client library. */
    host: string;

    /** A short descriptive message; MUST be set by client library. */
    short_message: string;

    /** A long message that can i.e. contain a backtrace; optional. */
    full_message?: string;

    /**
     * Seconds since UNIX epoch with optional decimal places for milliseconds; SHOULD be set by client library.
     * Will be set to the current timestamp (now) by the server if absent.
     */
    timestamp?: number;

    /**
     * The level equal to the standard syslog levels; optional, default is 1 (ALERT).
     * @see https://en.wikipedia.org/wiki/Syslog#Severity_level
     */
    level?: LogLevel;

    /**
     * Every field you send and prefix with an underscore (_) will be treated as an additional field.
     * Allowed characters in field names are any word character (letter, number, underscore), dashes and dots.
     * The verifying regular expression is: ^[\w\.\-]*$. Libraries SHOULD not allow to send id as additional field (_id).
     * Graylog server nodes omit this field automatically.
     */
    [_additionalFieldName: string]: unknown;
}

interface GelfLoggerAdditionalInfo {
    host: string;
}

export class GelfLoggerTransport implements LoggerTransport {
    private readonly maxFieldLength = 10000;

    constructor(private httpLoggerUrl: string, private additionalInfo: GelfLoggerAdditionalInfo) {
    }

    public log(level: LogLevel, message: string, context?: LoggerContext & Partial<ContextStore>): void {
        const body: GelfPayload = {
            version: '1.1',
            host: this.additionalInfo.host,
            short_message: message,
            timestamp: Date.now() / 1000,
            level,

            /* eslint-disable @typescript-eslint/naming-convention */
            _traceId: context?.traceId,
            _requestType: context?.requestType,
            _duration: context?.duration,
            _controller: context?.controller,
            _method: context?.method,
            _originalUrl: context?.originalUrl,
            _requestUrl: context?.requestUrl,
            _requestBody: gelfTruncateFieldOverLimit(context?.requestBody, this.maxFieldLength),
            _requestQuery: context?.requestQuery,
            _requestHeaders: context?.requestHeaders,
            _requestUser: context?.requestUser,
            _responseCode: context?.responseCode,
            _responseBody: gelfTruncateFieldOverLimit(context?.responseBody, this.maxFieldLength),
            _data: gelfTruncateFieldOverLimit(context?.data, this.maxFieldLength),
            _error: context?.error,
            /* eslint-enable */
        };

        if (context?.error instanceof Error) {
            body.full_message = context.error.stack;
        } else if (typeof context?.error === 'string') {
            body.full_message = context.error;
        }

        fetch(this.httpLoggerUrl, {
            method: 'POST',
            body: JSON.stringify(body),
        }).catch(error => {
            // eslint-disable-next-line no-console
            console.warn('GelfLoggerTransport', this.httpLoggerUrl, error);
        });
    }
}
