CREATE DATABASE "example-service-test";
CREATE USER "example-service-test" WITH PASSWORD 'test';
GRANT ALL PRIVILEGES ON DATABASE "example-service-test" TO "example-service-test";
\c "example-service-test";
GRANT ALL ON SCHEMA public TO "example-service-test";
