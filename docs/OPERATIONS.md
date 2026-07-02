# example-service — operations

Health probes and centralized logging.

---

## Health probes

| Endpoint | Purpose |
|----------|---------|
| `GET /api/health/live` | Liveness — process is running |
| `GET /api/health/ready` | Readiness — DB + RabbitMQ + consumer |
| `GET /api/health` | Full dependency status |

---

## Logging

Remote logger URL and console logger — in **`config/*.yml`** (`application.httpLoggerUrl`) and env (`EXAMPLE_SERVICE_CONSOLE_LOGGER_ENABLE=1` in `start:dev`).

See [.cursor/guidelines.md](../.cursor/guidelines.md).

---

## RabbitMQ

Command consumer scaffold: `RabbitMqCommandsConsumer` + `RabbitMqCommandHandler`.  
Handlers are registered in `src/app/consumer/rabbitmq-command-handlers.ts`.

On startup, logs should show:

```text
Listening on queue "example-service.commands" (...)
```

If handlers are empty, the consumer will start but no routing keys will appear in the log.
