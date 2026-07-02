import { Injectable } from '@nestjs/common';

import { HttpClient } from '@example/infrastructure/http-client/http-client';

import { LoggerService } from '../logger/logger.service';

@Injectable()
export class HttpClientService extends HttpClient {
    constructor(logger: LoggerService) {
        super(logger);
    }
}
