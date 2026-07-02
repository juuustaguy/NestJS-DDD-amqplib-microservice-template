import { ValidationError, validateSync } from 'class-validator';

import { BadRequestException } from '@nestjs/common';

export function validationErrorsToString(error: ValidationError, shouldDecorate = false, hasParent = false, parentPath = ``): string {
    const boldStart = shouldDecorate ? `\x1b[1m` : ``;
    const boldEnd = shouldDecorate ? `\x1b[22m` : ``;
    const propConstraintFailed = (propertyName: string): string => {
        const messages: string[] = [` - property ${boldStart}${parentPath}${propertyName}${boldEnd} has failed the following constraints: \n`];
        Object.keys(error.constraints || {}).forEach(key => messages.push(`  -- ${boldStart}${key}${boldEnd} - ${(error.constraints || {})[key]}\n`));
        return messages.join('');
    };

    if (!hasParent) {
        return (
            `An instance of ${boldStart}${error.target ? error.target.constructor.name : 'an object'}${boldEnd} has failed the validation:\n`
            + (error.constraints ? propConstraintFailed(error.property) : ``)
            + error.children.map(childError => validationErrorsToString(childError, shouldDecorate, true, error.property)).join(``)
        );
    }

    const formattedProperty = Number.isInteger(+error.property) ? `[${error.property}]` : `${parentPath ? `.` : ``}${error.property}`;

    if (error.constraints) {
        return propConstraintFailed(formattedProperty);
    }

    return error.children.map(childError => validationErrorsToString(childError, shouldDecorate, true, `${parentPath}${formattedProperty}`)).join(``);
}

export function validationErrorListToString(errors: ValidationError[]): string {
    return errors.map(e => validationErrorsToString(e)).join('\n');
}

export function validateObject<T>(obj: T): void {
    const validationErrors = validateSync(obj as Record<string, unknown>);
    if (validationErrors.length > 0) {
        throw new BadRequestException(validationErrorListToString(validationErrors));
    }
}
