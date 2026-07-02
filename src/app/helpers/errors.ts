import { EntityNotFoundError } from 'typeorm';

import { BadRequestException, HttpException, InternalServerErrorException } from '@nestjs/common';

export function handleHttpBadRequestError<T = never>(error: Error): Promise<T> {
    if (error instanceof HttpException) {
        return Promise.reject(error);
    }
    if (error instanceof EntityNotFoundError) {
        return Promise.reject(new BadRequestException(error.message, error.stack));
    }
    return Promise.reject(new InternalServerErrorException(error.message, error.stack));
}
