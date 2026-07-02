# example-service — Testing Guidelines

How to write unit, integration, and e2e tests in this project. Complements [guidelines.md](./guidelines.md).

---

## General principles

### Complete Data Check Approach (preferred)

Assert data structures with a **single** `expect(...).toEqual(...)` instead of a chain of `expect(x.a).toBe(...)`.

**When to use:**

- objects and arrays with multiple fields;
- use-case and repository responses;
- HTTP response bodies in controller/e2e tests.

**Options:**

1. **Full object** — when all fields matter (preferred).
2. **Simplified mapper** — for large entities when only a subset of fields matters in the test.
3. **String snapshot** — only for small lists (rare).

```typescript
// ✅ Good
expect(result).toEqual({
  id: fixture.wallet.id,
  balance: '100.00',
  currency: 'RUB',
});

// ❌ Avoid
expect(result.id).toBe(fixture.wallet.id);
expect(result.balance).toBe('100.00');
```

For dates and random ids: use `expect.any(Date)`, `expect.any(String)` inside `toEqual`.

### Arrange – Act – Assert (AAA)

```typescript
it('should deduct from wallet', async () => {
  // Arrange
  mockRepository.findById.mockResolvedValue(wallet);

  // Act
  const result = await useCase.execute({ walletId: wallet.id, amount: 10 });

  // Assert
  expect(result).toEqual({ balanceAfter: 90 });
});
```

### Running tests

```bash
# All unit tests (src/**/*.spec.ts)
npm test

# CI mode
npm run test:cov

# E2E (test/*.e2e-spec.ts), requires Postgres
docker compose up -d db-psql17
npm run test:e2e

# Single file
npm test -- ping.use-case.spec.ts
```

Jest: `rootDir: src`, aliases from `tsconfig` (`@example/*`). `jest.setup.ts` mocks `@example/infrastructure/config/config`. `NODE_ENV=test` loads `config/test.yml`.

---

## Test helpers (`src/test-helpers/`)

| Module | Purpose |
|--------|---------|
| `test-utils.ts` | `mock`, `mockFn`, `mockProvider`, `mockProviderAuto`, `mockClass` |
| `mock-data-source.ts` | `mockDataSource`, `mockEntityManager`, `mockLoggerService` |
| `validate-test.ts` | `validateTest(dto)` — class-validator in sharable spec |
| `type-orm.test-bed.ts` | `TypeOrmTestBed`, `TypeOrmModuleTestBed` — real test DB |
| `fixture-manager.ts` | `FixtureManager` — create entities in DB tests |

Import via `@example/test/...`.

---

## Domain — use case (`*.use-case.spec.ts`)

- File next to the use case: `get-wallet.use-case.spec.ts`.
- All dependencies — mocks (`jest.Mocked` or `mock()`).
- Cover: success, empty data, business rule violations (error message).
- **Do not** bootstrap Nest or hit a real database.

```typescript
describe('GetWalletUseCase', () => {
  let useCase: GetWalletUseCase;
  let repository: jest.Mocked<WalletDomainRepository>;

  beforeEach(() => {
    repository = { findById: jest.fn() };
    useCase = new GetWalletUseCase(repository);
  });

  it('should return wallet', async () => {
    repository.findById.mockResolvedValue({ id: '1', balance: 100 });
    await expect(useCase.execute({ walletId: '1' })).resolves.toEqual({
      id: '1',
      balance: 100,
    });
  });
});
```

---

## Sharable — DTO (`sharable/**/*.spec.ts`)

- `validateTest(new SomeRequest({ ... }))` → `''` if valid, otherwise error text.
- Test edge cases: empty fields, invalid types.

```typescript
import { validateTest } from '@example/test/validate-test';

it('should fail without required field', () => {
  expect(validateTest(new CreateWalletRequest({}))).not.toBe('');
});
```

---

## Application — controller (`*.controller.spec.ts`)

- `Test.createTestingModule` with mocked `DataSource` (`mockDataSource` from test-helpers).
- Scenarios per endpoint:
  - success (200 + body);
  - 400 on invalid body (`validateObject`);
  - use-case error → 400 via `handleHttpBadRequestError`.

**Constructor verification** (when the controller creates `new UseCase(repo)`):

```typescript
beforeEach(() => {
  useCase = mockClass(GetWalletUseCase, { execute: jest.fn() });
  expect(useCase.constructor).not.toHaveBeenCalled();
});

it('should call use case with repository from transaction', async () => {
  useCase.execute.mockResolvedValueOnce({ balance: 100 });
  const repo = mockClass(WalletRepository);

  await request(app.getHttpServer())
    .post('/api/wallets/get')
    .send({ walletId: '1' })
    .expect(200);

  expect(repo.constructor).toHaveBeenCalledExactlyOnceWith(mockEntityManager);
  expect(useCase.constructor).toHaveBeenCalledExactlyOnceWith(repo);
});
```

Imports — only at the top of the file, no dynamic import.

---

## Infrastructure — repository (`*.repository.spec.ts`)

- **Real** test DB: `TypeOrmTestBed`, `environmentTest` (`example-service-test`).
- `beforeAll` → `connect()`; `afterAll` → `disconnect()`.
- **Every test:** `startTransaction()` in `beforeEach`, `rollbackTransaction()` in `afterEach` — required for isolation.
- Fixtures via `FixtureManager` or a dedicated `createFixtures(manager)` function.

```typescript
describe('WalletRepository', () => {
  let dbTest: TypeOrmTestBed;
  let repository: WalletRepository;

  beforeAll(async () => {
    dbTest = new TypeOrmTestBed();
    await dbTest.connect();
  });

  afterAll(async () => dbTest.disconnect());

  beforeEach(async () => {
    await dbTest.startTransaction();
    repository = new WalletRepository(dbTest.manager);
  });

  afterEach(() => dbTest.rollbackTransaction());

  it('should find wallet by id', async () => {
    const wallet = await repository.findById(/* id from fixture */);
    expect(wallet).toEqual({ /* full expected body */ });
  });
});
```

---

## E2E (`test/app.e2e-spec.ts`)

- Bootstraps `AppModule`, `setGlobalPrefix('api')`.
- Minimum per public route: **not 404**.
- Public health (`/api/health/*`) and business endpoints — no HTTP auth (internal network only).

```typescript
it('/api/index (GET)', () =>
  request(app.getHttpServer()).get('/api/index').expect(200).expect('Hello, World!'));
```

New endpoint — add a describe/it in this file (or a separate `*.e2e-spec.ts` with the same bootstrap).

E2E requires an available PostgreSQL instance (see README).

---

## Logger / infrastructure unit tests

- Transports and `LoggerEngine` — isolated specs without Nest.
- Mock `fetch` for GELF when needed.

---

## Checklist for a new feature

- [ ] `sharable/*.spec.ts` — Request validation (and Response if present)
- [ ] `domain/.../*.use-case.spec.ts` — business logic branches
- [ ] `infrastructure/.../*.repository.spec.ts` — if there is a repository with SQL
- [ ] `app/.../*.controller.spec.ts` — HTTP, guard, validation, errors
- [ ] `test/app.e2e-spec.ts` — reachability
- [ ] On entity change — migration + manual revert/run check

---

## What to avoid

- Repository specs without transaction rollback (races and flakes).
- Duplicating the same cases in e2e and controller spec without good reason.
- Testing implementation details (private methods) instead of behavior.
- Trivial tests like `expect(true).toBe(true)`.
- Importing `infrastructure/entity` from `domain` in production code (domain tests — mocks only).

---

## See also

- [guidelines.md](./guidelines.md) — architecture and adding endpoints
- [README.md](../README.md) — Docker and configuration
