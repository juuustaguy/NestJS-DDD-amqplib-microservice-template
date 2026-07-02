export interface LoggerDomainContext {
    error?: Error | string;
    duration?: number;
    controller?: string;
    method?: string;
    originalUrl?: string;
    requestUrl?: string;
    requestBody?: unknown;
    requestQuery?: unknown;
    data?: object;
}

export interface LoggerDomainRepository {
    log(message: string, context?: LoggerDomainContext): void;
    info(message: string, context?: LoggerDomainContext): void;
    warn(message: string, context?: LoggerDomainContext): void;
    error(message: string, context?: LoggerDomainContext): void;
}
