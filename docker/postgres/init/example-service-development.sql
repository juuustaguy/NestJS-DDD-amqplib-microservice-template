CREATE DATABASE "example-service-development";
CREATE USER "example-service-development" WITH PASSWORD 'development';
GRANT ALL PRIVILEGES ON DATABASE "example-service-development" TO "example-service-development";
\c "example-service-development";
GRANT ALL ON SCHEMA public TO "example-service-development";
