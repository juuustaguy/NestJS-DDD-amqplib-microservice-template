#!/usr/bin/env bash
# DDD import zone checks (mirrors import/no-restricted-paths in eslint.config.mjs).
# Aliases: @example/* (see tsconfig.json).

CHECK_IMPORTS_FAILED=false

function forbidden_ts() {
    if [[ ! -e "$1" ]]; then
        return
    fi
    if grep --color --include=\*.ts --exclude=\*.spec.ts -E "$2" "$1" -R; then
        echo "[FAIL-TS] path \"$1\" must not import: $2"
        CHECK_IMPORTS_FAILED=true
    fi
}

function forbidden_spec() {
    if [[ ! -e "$1" ]]; then
        return
    fi
    if grep --color --include=\*.spec.ts -E "$2" "$1" -R; then
        echo "[FAIL-SPEC] path \"$1\" must not import: $2"
        CHECK_IMPORTS_FAILED=true
    fi
}

EXAMPLE_INFRA='@example/infrastructure'
EXAMPLE_ENV='@example/environment'
EXAMPLE_DOMAIN='@example/domain'
EXAMPLE_SHARABLE='@example/sharable'
EXAMPLE_TEST='@example/test'
EXAMPLE_APP_CORE='@example/app-core'
EXAMPLE_APP_CUSTOMS='@example/app-customs'
EXAMPLE_APP_CONSUMER='@example/app-consumer'
EXAMPLE_APP_SERVICE='@example/app-service'

# --- test-helpers (app-customs, app-consumer, environment allowed for mocks) ---
forbidden_ts ./src/test-helpers "${EXAMPLE_INFRA}|${EXAMPLE_APP_CORE}"
forbidden_spec ./src/test-helpers "${EXAMPLE_INFRA}|${EXAMPLE_ENV}|${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"

# --- sharable ---
forbidden_ts ./src/sharable "${EXAMPLE_INFRA}|${EXAMPLE_ENV}|${EXAMPLE_DOMAIN}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"
forbidden_spec ./src/sharable "${EXAMPLE_INFRA}|${EXAMPLE_ENV}|${EXAMPLE_DOMAIN}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"

# --- migration ---
forbidden_ts ./src/migration "${EXAMPLE_INFRA}|${EXAMPLE_ENV}|${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"
forbidden_spec ./src/migration "${EXAMPLE_INFRA}|${EXAMPLE_ENV}|${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"

# --- infrastructure (imports within the layer via @example/infrastructure/* are allowed) ---
forbidden_ts ./src/infrastructure "${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"
forbidden_spec ./src/infrastructure "${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"

# --- environments ---
forbidden_ts ./src/environments "${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"
forbidden_spec ./src/environments "${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"

# --- domain ---
forbidden_ts ./src/domain "${EXAMPLE_INFRA}|${EXAMPLE_ENV}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"
forbidden_spec ./src/domain "${EXAMPLE_INFRA}|${EXAMPLE_ENV}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"

# --- app (Nest application layer) ---
forbidden_ts ./src/app/core "${EXAMPLE_ENV}|${EXAMPLE_TEST}|${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_INFRA}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}|typeorm"
forbidden_spec ./src/app/core "${EXAMPLE_ENV}|${EXAMPLE_TEST}|${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_INFRA}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}|typeorm"

forbidden_ts ./src/app/customs "${EXAMPLE_TEST}|${EXAMPLE_APP_CONSUMER}"
forbidden_spec ./src/app/customs "${EXAMPLE_APP_CONSUMER}"

forbidden_ts ./src/app/consumer "${EXAMPLE_ENV}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}"
forbidden_spec ./src/app/consumer "${EXAMPLE_APP_CORE}"

forbidden_ts ./src/app/service "${EXAMPLE_ENV}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}"
forbidden_spec ./src/app/service "${EXAMPLE_APP_CORE}"

forbidden_ts ./src/app/controller "${EXAMPLE_ENV}|${EXAMPLE_TEST}"
forbidden_spec ./src/app/controller "${EXAMPLE_ENV}"

forbidden_ts ./src/app/interceptors "${EXAMPLE_ENV}|${EXAMPLE_TEST}"
forbidden_spec ./src/app/interceptors "${EXAMPLE_ENV}"

# --- src root (bootstrap, TypeORM CLI) ---
forbidden_ts ./src/main.ts "${EXAMPLE_INFRA}|${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"
forbidden_ts ./src/typeorm-config.ts "${EXAMPLE_INFRA}|${EXAMPLE_DOMAIN}|${EXAMPLE_SHARABLE}|${EXAMPLE_TEST}|${EXAMPLE_APP_CORE}|${EXAMPLE_APP_CUSTOMS}|${EXAMPLE_APP_CONSUMER}"

if [ "$CHECK_IMPORTS_FAILED" = true ]; then
    exit 1
fi

exit 0
