import './load-env';

import { DataSource } from 'typeorm';

import { environment, environmentTest } from '@example/environment/environment';

// eslint-disable-next-line no-console
console.log(`[OrmConfig] Use ${process.env.EXAMPLE_SERVICE_DB_TEST ? 'test' : 'main'} DB`);
const connectionSource = new DataSource(
    process.env.EXAMPLE_SERVICE_DB_TEST ? environmentTest.connectionOptions : environment.connectionOptions
);

export default connectionSource;
