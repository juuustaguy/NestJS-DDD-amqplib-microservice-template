import { LoggerContext } from './interfaces/logger-context';
import { LogLevel } from './log-level';
import { LoggerEngine } from './logger-engine';
import { ContextTracing } from './context-tracing/context-tracing';

export class LoggerWithTracing extends LoggerEngine<LoggerContext> {
    constructor(private contextTracing: Pick<ContextTracing, 'getStore'>) {
        super();
    }

    protected persist(level: LogLevel, message: string, context?: LoggerContext): void {
        const store = this.contextTracing.getStore();
        const tracingContext = store || context
            ? { ...context, ...store }
            : undefined;
        super.persist(level, message, tracingContext);
    }
}
