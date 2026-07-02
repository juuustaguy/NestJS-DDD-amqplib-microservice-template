#!/usr/bin/env bash

ls /docker-entrypoint-initdb.d/ > /dev/null
for sqlScript in /docker-entrypoint-initdb.d/*.sql; do
    echo '#########' execute ${sqlScript} '#########'
    PGPASSWORD=${POSTGRES_PASSWORD} psql -U postgres < "${sqlScript}"
done
