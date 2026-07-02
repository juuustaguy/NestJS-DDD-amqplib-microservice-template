# RabbitMQ (template)

Command consumer scaffold: `RabbitMqCommandsConsumer` + `RabbitMqCommandHandler`.

## Defaults (rename for your service)

| Parameter | Env | Default value |
|-----------|-----|---------------|
| Commands exchange | `EXAMPLE_SERVICE_RABBITMQ_COMMANDS_EXCHANGE` | `example.commands.v1` |
| Events exchange | `EXAMPLE_SERVICE_RABBITMQ_EVENTS_EXCHANGE` | `example.events.v1` |
| Commands queue | `EXAMPLE_SERVICE_RABBITMQ_COMMANDS_QUEUE` | `example-service.commands` |

## Adding a handler

1. Create a consumer in `src/app/consumer/<feature>/`.
2. Implement `RabbitMqCommandHandler` (`routingKey` + `handle`).
3. Register the class in `src/app/consumer/rabbitmq-command-handlers.ts`.

On startup, logs should show:

```text
Listening on queue "example-service.commands" (<routing.keys>)
```

See [docs/CUSTOMIZE.md](./CUSTOMIZE.md) — rename the template for a new service.
