import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

export type ContextStore = {
    traceId: string;
};

export class ContextTracing extends AsyncLocalStorage<ContextStore> {
    public runContext<R>(callback: () => R): R {
        return super.run({ traceId: randomUUID() }, callback);
    }
}
