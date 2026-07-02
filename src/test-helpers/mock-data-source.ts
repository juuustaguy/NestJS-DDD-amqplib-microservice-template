import { DataSource, EntityManager } from 'typeorm';

import { LoggerService } from '@example/app-customs/logger/logger.service';

import { mock, mockProvider } from './test-utils';

export const mockEntityManager = mock<EntityManager>({ mock: 'EntityManager', getRepository: jest.fn() } as Partial<EntityManager>);

function mockTransaction<T>(isolationLevel: string | ((entityManager: EntityManager) => Promise<T>),
                            runInTransaction?: (entityManager: EntityManager) => Promise<T>): Promise<T> {
    const fn: (entityManager: EntityManager) => Promise<T> = typeof isolationLevel === 'function' ? isolationLevel : runInTransaction;
    return fn(mockEntityManager);
}

export const mockDataSource = mockProvider(DataSource, {
    manager: mockEntityManager,
    transaction: jest.fn(mockTransaction),
});

export const mockLoggerService = mockProvider(LoggerService, {
    log: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
});
