# Renaming the template

The template uses the placeholder name **`example-service`**. Before development, replace it with your microservice name (e.g. `billing-service`).

Below: `example` → `billing`, `EXAMPLE_SERVICE` → `BILLING_SERVICE`.

## 1. Mechanical search-and-replace (ripgrep / IDE)

Search the repository and replace (case matters):

| From | To |
|------|-----|
| `example-service` | `billing-service` |
| `example-service-development` | `billing-service-development` |
| `example-service-test` | `billing-service-test` |
| `EXAMPLE_SERVICE_` | `BILLING_SERVICE_` |
| `@example/` | `@billing/` |
| `example.commands.v1` | `billing.commands.v1` |
| `example.events.v1` | `billing.events.v1` |
| `example-service.commands` | `billing-service.commands` |
| `'example-service'` (GELF host) | `'billing-service'` |

Files with special names:

- `docker/postgres/init/example-service-*.sql` → rename
- `package.json` → `"name": "billing-service"`

## 2. tsconfig.json

Update `paths`:

```json
"@billing/infrastructure/*": ["infrastructure/*"],
"@billing/domain/*": ["domain/*"],
...
```

## 3. check-imports.sh

Replace variable prefix `EXAMPLE_` → `BILLING_` and values `@example/` → `@billing/`.

## 4. Ports and database

In `src/environments/environment.ts`, `docker-compose.yml`, and `.env.example`, set unique values for:

- `BILLING_SERVICE_HTTP_PORT`
- `BILLING_SERVICE_DB_PORT` (host mapping in compose)

## 5. RabbitMQ

Align exchange/queue names with your platform (see [RABBITMQ.md](./RABBITMQ.md)).

## 6. Verification

```bash
npm run check:imports
npm run lint
npm run build
npm test
```

## 7. Documentation

Update `README.md`, `AGENTS.md`, and `docs/PROJECT.md` for your domain.
