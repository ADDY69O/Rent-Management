import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthErrorCode } from './enums/auth-error.enum';
import { UserRole } from './enums/user-role.enum';
import { authApiError } from './errors/auth-api-errors';
import { JwtPayload } from './interface/jwt-payload.interface';

interface RequestWithUser {
  user?: JwtPayload;
}

@Injectable()
export class AdminOnlyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<RequestWithUser>();
    if (!req.user || req.user.role !== UserRole.ADMIN) {
      authApiError(AuthErrorCode.FORBIDDEN_ROLE);
    }
    return true;
  }
}

@Injectable()
export class TenantOnlyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<RequestWithUser>();
    if (!req.user || req.user.role !== UserRole.TENANT) {
      authApiError(AuthErrorCode.FORBIDDEN_ROLE);
    }
    return true;
  }
}
