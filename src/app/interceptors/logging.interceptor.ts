import { ServerResponse } from 'http';
import { Request } from 'express';
import { Observable, catchError, tap, throwError } from 'rxjs';

import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { HttpException } from '@nestjs/common/exceptions/http.exception';

import { LoggerContext } from '@example/infrastructure/logger';
import { LoggerService } from '@example/app-customs/logger/logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    constructor(private readonly loggerService: LoggerService) {
    }

    public intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const start = Date.now();
        const http = context.switchToHttp();
        const req = http.getRequest<Request>();
        const logContext: LoggerContext = {
            requestType: 'inbound_request',
            method: req.method,
            originalUrl: req.originalUrl,
            requestBody: req.body,
            requestQuery: req.query,
            requestHeaders: req.headers,
        };
        this.loggerService.log('INBOUND REQUEST - START', { ...logContext });

        return next.handle().pipe(
            tap(responseBody => {
                logContext.requestType = 'inbound_reply';
                logContext.duration = Date.now() - start;
                logContext.responseBody = responseBody;
                logContext.responseCode = http.getResponse<ServerResponse>().statusCode;
                if ((logContext.duration ?? 0) > 2000) {
                    this.loggerService.warn('INBOUND REQUEST - FINISH', logContext);
                } else {
                    this.loggerService.log('INBOUND REQUEST - FINISH', logContext);
                }
            }),
            catchError((error: string | Error) => {
                logContext.requestType = 'inbound_reply';
                logContext.duration = Date.now() - start;
                logContext.error = error;
                if (error instanceof HttpException) {
                    logContext.responseCode = error.getStatus();
                } else {
                    logContext.responseCode = http.getResponse<ServerResponse>().statusCode;
                }
                if ((logContext.responseCode ?? 0) >= 500) {
                    this.loggerService.error('INBOUND REQUEST - FINISH', logContext);
                } else {
                    this.loggerService.info('INBOUND REQUEST - FINISH', logContext);
                }
                return throwError(() => error);
            })
        );
    }
}
