import { validateSync } from 'class-validator';

import { validationErrorListToString } from '../infrastructure/validation/class-validator';

export function validateTest<T>(obj: T): string {
    const validationErrors = validateSync(obj as Record<string, unknown>);
    return validationErrorListToString(validationErrors);
}
