# NestJS DDD Microservice Template

A **NestJS 11** microservice skeleton with DDD layers, **PostgreSQL**, **RabbitMQ** (command consumer), health probes, and structured logging.

Use it as a starting point for new services (including via **GitHub → Use this template**).

| Document | Contents |
|----------|----------|
| [docs/CUSTOMIZE.md](docs/CUSTOMIZE.md) | **Rename** `example-service` → your service |
| [docs/PROJECT.md](docs/PROJECT.md) | Purpose and layers |
| [docs/RABBITMQ.md](docs/RABBITMQ.md) | RabbitMQ, handlers |
| [docs/OPERATIONS.md](docs/OPERATIONS.md) | Health, logging |
| [.cursor/guidelines.md](.cursor/guidelines.md) | DDD, code style |
| [.cursor/testing-guidelines.md](.cursor/testing-guidelines.md) | Tests |
| [AGENTS.md](AGENTS.md) | For AI agents |

---

## What's included

- `app/` — controllers, consumers, services (health), customs (config, logger, http-client)
- `domain/` — use cases (empty scaffold)
- `infrastructure/` — TypeORM utils, logger (console + GELF), RabbitMQ, validation
- `sharable/` — DTO contracts
- `check-imports.sh` + ESLint — DDD import zones
- Docker Compose — PostgreSQL for dev/test

Default service name in the template: **`example-service`** (`EXAMPLE_SERVICE_*`, `@example/*`).

---

## Quick start

```bash
cp .env.example .env
docker compose up -d
npm install
npm run build
npm run start:dev
```

Verify:

- `GET http://127.0.0.1:3006/api/health/live`
- `GET http://127.0.0.1:3006/api/index` → `Hello, World!`

**RabbitMQ** is required (`EXAMPLE_SERVICE_RABBITMQ_URL` in `.env`).

Default ports: HTTP **3006**, PostgreSQL **5436** (to avoid clashes with other local services).

---

## Publish to GitHub

```bash
cd nestjs-ddd-microservice-template
git init
git add .
git commit -m "Initial microservice template"
gh repo create nestjs-ddd-microservice-template --public --source=. --push
```

In repository settings: **Settings → General → Template repository** ✓

---

## Tests and quality

```bash
npm test
npm run test:e2e
npm run check:imports
npm run lint
```

---

## Create a new service from the template

1. **Use this template** on GitHub, or `git clone` + add a new remote.
2. Follow [docs/CUSTOMIZE.md](docs/CUSTOMIZE.md) — replace `example` → `billing`, `aml`, etc.
3. Add domain logic, migrations, and command handlers.
