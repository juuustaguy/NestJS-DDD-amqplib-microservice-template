import { ContextStore, ContextTracing } from './context-tracing';

jest.mock('node:crypto', () => ({
    randomUUID: jest.fn(() => 'test-uuid-test-uuid-test'),
}));

describe('ContextTracing', () => {
    it('should be defined', () => {
        expect(new ContextTracing()).toBeDefined();
    });

    it('should trace context', () => {
        const tracing = new ContextTracing();

        const context: ContextStore[] = [];
        context.push(tracing.getStore());
        tracing.runContext(() => {
            context.push(tracing.getStore());
            context.push(tracing.getStore());
        });
        context.push(tracing.getStore());

        expect(context).toEqual([
            undefined,
            { traceId: 'test-uuid-test-uuid-test' },
            { traceId: 'test-uuid-test-uuid-test' },
            undefined,
        ]);
    });
});
