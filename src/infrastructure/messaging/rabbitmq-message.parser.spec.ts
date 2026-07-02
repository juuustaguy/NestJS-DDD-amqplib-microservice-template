import { InvalidRabbitMqMessageError, parseRabbitMqMessageBody } from './rabbitmq-message.parser';

describe('parseRabbitMqMessageBody', () => {
    it('should parse valid JSON body', () => {
        expect(parseRabbitMqMessageBody(Buffer.from('{"message_id":"1"}'))).toEqual({ message_id: '1' });
    });

    it('should throw InvalidRabbitMqMessageError for invalid JSON', () => {
        expect(() => parseRabbitMqMessageBody(Buffer.from('not-json'))).toThrow(InvalidRabbitMqMessageError);
    });
});
