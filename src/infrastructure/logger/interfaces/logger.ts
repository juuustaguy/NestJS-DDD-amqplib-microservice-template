export type Logger<Context> = {
    log(message: string, context?: Context): void;

    info(message: string, context?: Context): void;

    warn(message: string, context?: Context): void;

    error(message: string, context?: Context): void;
};
