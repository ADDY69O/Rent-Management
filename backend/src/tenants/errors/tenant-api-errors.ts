import { HttpStatus } from '@nestjs/common';
import { throwApiError } from '../../common/errors/api-errors';
import { ErrorDefinition } from '../../common/errors/error-definition.interface';
import { TenantErrorCode } from '../enums/tenant-error.enum';

export const TENANT_ERRORS: Record<TenantErrorCode, ErrorDefinition> = {
  [TenantErrorCode.TENANT_NOT_FOUND]: {
    errorCode: 'TENANT_404',
    statusCode: HttpStatus.NOT_FOUND,
    message: 'Tenant not found.',
    action: 'Check the tenant ID and try again.',
  },
  [TenantErrorCode.ROOM_ALREADY_OCCUPIED]: {
    errorCode: 'TENANT_409_ROOM_OCCUPIED',
    statusCode: HttpStatus.CONFLICT,
    message: 'The selected room already has an active tenant.',
    action: 'Move out the current tenant or select a vacant room.',
  },
  [TenantErrorCode.TENANT_ALREADY_MOVED_OUT]: {
    errorCode: 'TENANT_400_MOVED_OUT',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'This tenant has already moved out.',
    action: 'No further move-out action is needed.',
  },
};

export function tenantApiError(code: TenantErrorCode): never {
  return throwApiError(TENANT_ERRORS, code);
}
