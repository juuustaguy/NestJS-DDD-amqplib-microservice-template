export interface RabbitMqOptions {
    url: string | null;
    commandsExchange: string;
    eventsExchange: string;
    commandsQueue: string;
}
