import { HttpStatus } from '@nestjs/common';
import { throwApiError } from '../../common/errors/api-errors';
import { ErrorDefinition } from '../../common/errors/error-definition.interface';
import { AuthErrorCode } from '../enums/auth-error.enum';

export const AUTH_ERRORS: Record<AuthErrorCode, ErrorDefinition> = {
  [AuthErrorCode.INVALID_CREDENTIALS]: {
    errorCode: 'AUTH_401_CREDENTIALS',
    statusCode: HttpStatus.UNAUTHORIZED,
    message: 'Invalid email or password.',
    action: 'Verify your email and password and try again.',
  },
  [AuthErrorCode.ADMIN_ALREADY_EXISTS]: {
    errorCode: 'AUTH_409_EXISTS',
    statusCode: HttpStatus.CONFLICT,
    message: 'An admin account has already been set up.',
    action: 'Sign in with your existing admin credentials.',
  },
  [AuthErrorCode.UNAUTHORIZED]: {
    errorCode: 'AUTH_401_UNAUTHORIZED',
    statusCode: HttpStatus.UNAUTHORIZED,
    message: 'You are not authorized to access this resource.',
    action: 'Sign in again to continue.',
  },
  [AuthErrorCode.TENANT_NOT_FOUND_FOR_OTP]: {
    errorCode: 'AUTH_404_TENANT_OTP',
    statusCode: HttpStatus.NOT_FOUND,
    message: 'No active tenant account found with that email or phone number.',
    action: 'Check your registered email/phone or contact the property owner.',
  },
  [AuthErrorCode.INVALID_OR_EXPIRED_OTP]: {
    errorCode: 'AUTH_400_OTP',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'The verification code is invalid or has expired.',
    action: 'Request a new 6-digit code and try again.',
  },
  [AuthErrorCode.FORBIDDEN_ROLE]: {
    errorCode: 'AUTH_403_ROLE',
    statusCode: HttpStatus.FORBIDDEN,
    message: 'You do not have permission to access this resource.',
    action: 'Sign in with the appropriate account.',
  },
};

export function authApiError(code: AuthErrorCode): never {
  return throwApiError(AUTH_ERRORS, code);
}
