# example-service — purpose (template)

An **internal** microservice template: HTTP API + RabbitMQ command consumer + PostgreSQL.

## Layers

| Layer | Directory | Responsibility |
|-------|-----------|----------------|
| Application | `src/app/` | Nest modules, controllers, consumers, cron |
| Domain | `src/domain/` | use cases, repository ports |
| Infrastructure | `src/infrastructure/` | TypeORM, logger, RabbitMQ, config |
| Sharable | `src/sharable/` | DTOs (class-validator) |

## Entry points

- HTTP: `src/app/controller/`
- RabbitMQ: `src/app/consumer/` → `RabbitMqCommandHandler`
- Health: `GET /api/health/*`

Renaming the template: [CUSTOMIZE.md](./CUSTOMIZE.md).
