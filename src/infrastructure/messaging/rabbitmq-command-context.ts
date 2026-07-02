/** AMQP message metadata passed to the handler along with the body. */
export interface RabbitMqCommandContext {
    exchange: string;
    routingKey: string;
}
