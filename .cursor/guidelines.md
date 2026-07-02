# example-service — Project Guidelines

Documentation for developers and agents: repository layout, architecture, adding features, code review.

Project rules live in **`.cursor/`** — the primary source for Cursor and other agents (see [AGENTS.md](../AGENTS.md) in the repository root).

See also: [testing-guidelines.md](./testing-guidelines.md) — how to write and organize tests.

---

## Repository structure

```
example-service/
├── config/                    # node-config (default.yml, test.yml, local.yml)
├── docker/                    # Dockerfiles for Postgres and Node
├── docker-compose.yml         # local: PostgreSQL
├── docker-compose.override.example.yml  # optional: Nest in Docker
├── src/
│   ├── main.ts                # bootstrap, global prefix `api`
│   ├── typeorm-config.ts      # migration CLI
│   ├── app/                   # Application layer (NestJS)
│   │   ├── app.module.ts
│   │   ├── controller/        # HTTP controllers
│   │   ├── consumer/          # RabbitMQ command handlers
│   │   ├── customs/           # Nest modules: config, logger, http-client
│   │   ├── core/              # shared types for dynamic modules
│   │   ├── interceptors/
│   │   └── service/           # application services (health, etc.)
│   ├── domain/                # Domain layer
│   │   └── use-case/          # business scenarios, repository ports
│   ├── infrastructure/        # Infrastructure layer
│   │   ├── config/
│   │   ├── db-postgres/       # TypeORM entities, repositories
│   │   ├── logger/
│   │   ├── messaging/         # RabbitMQ (external broker)
│   │   └── validation/
│   ├── sharable/              # REST Request/Response (class-validator)
│   ├── environments/          # environment.ts, DB connection
│   ├── migration/             # TypeORM migrations
│   └── test-helpers/          # mocks, TypeOrmTestBed, validateTest
└── test/                      # e2e (*.e2e-spec.ts)
```

---

## High-level architecture

REST API microservice on **NestJS 11** + **PostgreSQL** + optional **RabbitMQ** (broker outside compose).

```
┌──────────────┐     HTTP      ┌─────────────────────────────┐
│   Clients    │──────────────▶│  example-service (NestJS)    │
│ (internal    │               │  prefix: /api                 │
│  services)   │               │                             │
└──────────────┘               └───────────┬─────────────────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    ▼                      ▼                      ▼
            ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
            │  PostgreSQL  │      │  RabbitMQ    │      │  GELF (opt.) │
            │  db-psql17   │      │  (external)  │      │  logs        │
            └──────────────┘      └──────────────┘      └──────────────┘
```

- **Local (default):** `docker compose up -d` + `npm run start:dev` — Postgres in Docker, Nest on the host (`localhost:5436`, API `http://127.0.0.1:3006/api`).
- **Nest in Docker (optional):** `docker compose up -d` with `docker-compose.override.yml` — see README; external network and IP `172.30.233.10` in compose override.

---

## DDD: layers

| Layer | Directory | Responsibility |
|-------|-----------|----------------|
| **Application** | `src/app/` | HTTP, guards, transactions, input validation, use-case invocation |
| **Domain** | `src/domain/` | Business logic, ports (`*DomainRepository`), no TypeORM/Nest |
| **Infrastructure** | `src/infrastructure/` | TypeORM, logger, RabbitMQ, node-config |
| **Sharable** | `src/sharable/` | REST request/response DTOs (`class-validator`) |

### Import zones (ESLint)

Follow `import/no-restricted-paths` in `eslint.config.mjs`:

- **domain** → only `domain`, `sharable`, `test-helpers`
- **app** → `app`, `domain`, `sharable`, `infrastructure`, `environments`, `test-helpers`
- **infrastructure** → `domain`, `infrastructure`, `sharable`, `environments`, `test-helpers`
- **sharable** → only `sharable`, `test-helpers`

### Path aliases (tsconfig)

| Alias | Path |
|-------|------|
| `@example/domain/*` | `domain/*` |
| `@example/infrastructure/*` | `infrastructure/*` |
| `@example/app-customs/*` | `app/customs/*` |
| `@example/app-consumer/*` | `app/consumer/*` |
| `@example/app-service/*` | `app/service/*` |
| `@example/app-core` | `app/core/index` |
| `@example/sharable` | `sharable/index` |
| `@example/environment/*` | `environments/*` |
| `@example/test/*` | `test-helpers/*` |

---

## Configuration

Directory `config/`, package [node-config](https://github.com/node-config/node-config):

| File | Purpose |
|------|---------|
| `default.yml` | default values |
| `test.yml` | when `NODE_ENV=test` (Jest) |
| `local.yml` | local secrets (**not in git**, in `.gitignore` and `.cursorignore`) |

**`application`** section:

- `httpLoggerUrl` — GELF URL or `null`

**`EXAMPLE_SERVICE_*`** variables for DB, port, RabbitMQ — defaults and assembly in `src/environments/environment.ts`; override in `.env` or `docker-compose.override.example.yml`.

The HTTP API is intended for internal network use only (no public internet exposure); separate HTTP authentication is **not** used in this service.

---

## Adding a new endpoint

### 1. Sharable — API contract

`src/sharable/<feature>/`:

- `*.request.ts` — class-validator, constructor `constructor(data?: Partial<T>)`
- `*.response.ts` if needed — often `RestApiResponse` from `sharable/common`
- `*.spec.ts` — `validateTest()` from `@example/test/validate-test`
- export in `sharable/index.ts`

### 2. Domain — use case

`src/domain/use-case/<feature>/`:

```typescript
export interface WalletDomainRepository {
  // port methods
}

export class GetWalletUseCase implements UseCase<GetWalletRequest, WalletView> {
  constructor(private readonly walletRepository: WalletDomainRepository) {}

  async execute(data: GetWalletRequest): Promise<WalletView> {
    // business logic only
  }
}
```

- Repository interface in domain; implementation in infrastructure.
- Business rule violations — `throw new Error('...')` or domain exceptions without HTTP coupling.
- Use case **does not** return `success: true` — that belongs in the controller/Response DTO wrapper.

### 3. Infrastructure — repository and entity

- Entity: `src/infrastructure/db-postgres/entity/`
- Repository: `implements *DomainRepository`, constructor `(private manager: EntityManager)`
- Map entity ↔ domain entity in the repository.

Migrations:

```bash
npm run typeorm:migration:check
npm run typeorm:migration:generate
npm run typeorm:migration:run
```

### 4. Application — controller

New file `src/app/<feature>.controller.ts` or a method in `app.controller.ts` for simple cases.

```typescript
@Controller('wallets')
export class WalletController {
  constructor(private readonly dataSource: DataSource) {}

  @Post('get')
  @HttpCode(200)
  async getWallet(@Body() body: GetWalletRequest): Promise<GetWalletResponse> {
    const request = new GetWalletRequest(body);
    validateObject(request);

    return this.dataSource.transaction(async manager => {
      const repo = new WalletRepository(manager);
      const useCase = new GetWalletUseCase(repo);
      const result = await useCase.execute(request);
      return new GetWalletResponse({ success: true, ...result });
    }).catch(handleHttpBadRequestError);
  }
}
```

**Controller responsibilities:**

- routing, guard, `validateObject`
- transaction `dataSource.transaction(async manager => ...)`
- `new Repository(manager)`, `new UseCase(repo)`
- `.catch(handleHttpBadRequestError)` — domain `Error` → HTTP 400

Register the controller in `app.module.ts`.

### 5. E2E

`test/app.e2e-spec.ts` — at minimum: endpoint is not 404; for protected routes — 401 without a token.

---

## Logging

- Domain port: `LoggerDomainRepository` (`domain/use-case/_repository/`)
- Infrastructure: `LoggerEngine`, transports (`Console`, `Gelf`)
- App: `LoggerService`, global `LoggingInterceptor`

---

## RabbitMQ

- Package: `amqplib`
- Scaffold: `infrastructure/messaging/`, `RabbitMqModule`
- Broker is **not** in this repository's `docker-compose` — `environment.rabbitMqOptions` (default `127.0.0.1:5672`)
- From the `node` container — `EXAMPLE_SERVICE_RABBITMQ_URL=amqp://...@rabbitmq:5672/` in override

---

## Code review

Compare the branch with the target (e.g. `main`). Focus on issues; keep the report concise.

**Check:**

1. **Architecture** — no business logic in controllers; domain does not import infrastructure/app; DTOs in sharable.
2. **Quality** — transactions for data mutations; no unnecessary `any`; no N+1 in repositories.
3. **Tests** — use-case spec, controller spec (auth/validation/errors), repository spec with `TypeOrmTestBed`, e2e reachability.
4. **Database** — migration when entities change.

**Critical:** domain → concrete TypeORM in use-case; missing guard on mutating API; no transaction.

**Not an error:** Nest exceptions in domain (if explicitly accepted in the project); TypeORM decorators in entities.

Report format: Critical / Minor / Missing + Summary.

---

## Commands

```bash
npm run start:dev          # API on host
npm run build
npm run lint
npm run check:tsc
npm test
npm run test:e2e           # requires DB
docker compose up -d
```

---

## Related documents

- [README.md](../README.md) — getting started, Docker, env
- [testing-guidelines.md](./testing-guidelines.md) — test style, AAA, mocks, repositories
- [docs/CUSTOMIZE.md](../docs/CUSTOMIZE.md) — rename the template for a new service
