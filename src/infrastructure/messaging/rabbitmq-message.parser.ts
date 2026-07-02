export class InvalidRabbitMqMessageError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'InvalidRabbitMqMessageError';
    }
}

export function parseRabbitMqMessageBody(content: Buffer): unknown {
    try {
        return JSON.parse(content.toString()) as unknown;
    } catch {
        throw new InvalidRabbitMqMessageError('Invalid JSON body');
    }
}
