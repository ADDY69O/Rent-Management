import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiErrorCode } from './api-error.enum';
import { ErrorDefinition } from './error-definition.interface';

export const API_ERRORS: Record<ApiErrorCode, ErrorDefinition> = {
  [ApiErrorCode.INTERNAL_ERROR]: {
    errorCode: 'COMMON_500',
    statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'An unexpected error occurred.',
    action: 'Please try again in a moment.',
  },
  [ApiErrorCode.INVALID_ID]: {
    errorCode: 'COMMON_400_ID',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'The provided identifier is invalid.',
    action: 'Check the ID format and try again.',
  },
  [ApiErrorCode.RESOURCE_NOT_FOUND]: {
    errorCode: 'COMMON_404',
    statusCode: HttpStatus.NOT_FOUND,
    message: 'The requested resource was not found.',
    action: 'Verify the identifier and try again.',
  },
  [ApiErrorCode.VALIDATION_FAILED]: {
    errorCode: 'COMMON_400_VALIDATION',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'Request validation failed.',
    action: 'Check the submitted fields and try again.',
  },
};

export function throwApiError<T extends string>(
  registry: Record<T, ErrorDefinition>,
  code: T,
): never {
  const definition = registry[code];
  throw new HttpException(
    {
      errorCode: definition.errorCode,
      statusCode: definition.statusCode,
      message: definition.message,
      action: definition.action,
    },
    definition.statusCode,
  );
}

export function apiError(code: ApiErrorCode): never {
  return throwApiError(API_ERRORS, code);
}
