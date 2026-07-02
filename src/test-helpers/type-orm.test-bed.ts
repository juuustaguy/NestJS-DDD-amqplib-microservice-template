import { DataSource, EntityManager, QueryRunner } from 'typeorm';

import { DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TestingModule } from '@nestjs/testing';

import { environmentTest } from '@example/environment/environment';

class TestBed {
    protected dataSource: DataSource;
    protected queryRunner: QueryRunner;

    public async startTransaction(): Promise<void> {
        await this.queryRunner.connect();
        await this.queryRunner.startTransaction();
    }

    public async rollbackTransaction(): Promise<void> {
        await this.queryRunner.rollbackTransaction();
    }

    public get manager(): EntityManager {
        return this.queryRunner.manager;
    }
}

export class TypeOrmTestBed extends TestBed {
    public async connect(): Promise<void> {
        this.dataSource = new DataSource(environmentTest.connectionOptions);
        await this.dataSource.initialize();
        this.queryRunner = this.dataSource.createQueryRunner();
    }

    public async disconnect(): Promise<void> {
        await this.queryRunner.release();
        await this.dataSource.destroy();
    }
}

export class TypeOrmModuleTestBed extends TestBed {
    public static forRoot(): DynamicModule {
        return TypeOrmModule.forRoot(environmentTest.connectionOptions);
    }

    constructor(private module: TestingModule) {
        super();
        this.dataSource = this.module.get(DataSource);
        this.queryRunner = this.dataSource.createQueryRunner();
    }

    public async destroy(): Promise<void> {
        await this.module.close();
    }
}
