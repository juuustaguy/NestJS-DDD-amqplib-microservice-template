import { Test, TestingModule } from '@nestjs/testing';

import { mockProviderAuto } from '@example/test/test-utils';

import { LoggerService } from '../logger/logger.service';

import { HttpClientService } from './http-client.service';

describe('HttpClientService', () => {
    let service: HttpClientService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [HttpClientService, mockProviderAuto(LoggerService)],
        }).compile();

        service = module.get<HttpClientService>(HttpClientService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
