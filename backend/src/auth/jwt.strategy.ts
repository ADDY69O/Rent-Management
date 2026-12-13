import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TenantsService } from '../tenants/tenants.service';
import { AuthRepository } from './auth.repository';
import { AuthErrorCode } from './enums/auth-error.enum';
import { UserRole } from './enums/user-role.enum';
import { authApiError } from './errors/auth-api-errors';
import { JwtPayload } from './interface/jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly authRepository: AuthRepository,
    private readonly tenantsService: TenantsService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') ?? 'dev-secret',
    });
  }

  async validate(payload: JwtPayload): Promise<JwtPayload> {
    if (payload.role === UserRole.TENANT) {
      const tenant = await this.tenantsService.findById(payload.sub);
      if (!tenant || !tenant.isActive) {
        authApiError(AuthErrorCode.UNAUTHORIZED);
      }
      return {
        sub: tenant.id,
        role: UserRole.TENANT,
        email: tenant.email,
        name: tenant.name,
      };
    }

    const admin = await this.authRepository.findById(payload.sub);
    if (!admin) {
      authApiError(AuthErrorCode.UNAUTHORIZED);
    }
    return {
      sub: admin._id.toString(),
      role: UserRole.ADMIN,
      email: admin.email,
      name: admin.name,
    };
  }
}
