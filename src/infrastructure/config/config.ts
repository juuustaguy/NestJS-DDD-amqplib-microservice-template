import { util } from 'config';
import { validateSync } from 'class-validator';

import { validationErrorListToString } from '@example/infrastructure/validation/class-validator';

import { Config } from './dto/config';

export const config = new Config(util.toObject());

const validationErrors = validateSync(config);
if (validationErrors.length > 0) {
    throw new Error(`[CONFIG] ${validationErrorListToString(validationErrors)}`);
}
