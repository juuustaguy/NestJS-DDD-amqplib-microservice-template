import { DeepPartial, EntityManager, EntityTarget, ObjectLiteral, SaveOptions } from 'typeorm';
import { validateSync } from 'class-validator';

export class FixtureManager {
    constructor(private manager: EntityManager) {
    }

    public createList<Entity>(entityClass: EntityTarget<Entity>, entityLikeList: DeepPartial<Entity>[]): Promise<Entity[]> {
        const repository = this.manager.getRepository(entityClass);
        const entityList = repository.create(entityLikeList);
        FixtureManager.validateEntities(entityList);
        return repository.save(entityList as DeepPartial<Entity>[], { reload: true });
    }

    public save<Entity>(entityList: Entity[], options?: SaveOptions): Promise<Entity[]> {
        FixtureManager.validateEntities<Entity>(entityList);
        return this.manager.save<Entity>(entityList, options);
    }

    private static validateEntities<Entity extends ObjectLiteral>(entityList: Entity[]): void {
        for (const entity of entityList) {
            const validationErrors = validateSync(entity as object);
            if (validationErrors.length) {
                throw new TypeError(validationErrors.toString());
            }
        }
    }
}
