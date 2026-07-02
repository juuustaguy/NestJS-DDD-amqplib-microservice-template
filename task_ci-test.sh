#!/usr/bin/env bash

# Run all tests in CI mode

echo "[BACKEND] CI-RUN"
npm run check:imports || exit 1
npm run check:tsc || exit 1
npm run lint || exit 1
npm run typeorm:test-db:migration:run || exit 1
npm run typeorm:test-db:migration:check || exit 1
npm run test:e2e || exit 1
npm run test:ci || exit 1
echo "[BACKEND] CI-DONE"
