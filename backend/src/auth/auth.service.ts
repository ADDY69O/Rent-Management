import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import * as nodemailer from 'nodemailer';
import { TenantsService } from '../tenants/tenants.service';
import { AuthRepository } from './auth.repository';
import {
  AdminProfileDto,
  AuthResponseDto,
  SetupStatusDto,
} from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterAdminDto } from './dto/register-admin.dto';
import {
  TenantAuthResponseDto,
  TenantOtpRequestResponseDto,
  TenantRequestOtpDto,
  TenantVerifyOtpDto,
} from './dto/tenant-otp.dto';
import { AuthErrorCode } from './enums/auth-error.enum';
import { UserRole } from './enums/user-role.enum';
import { authApiError } from './errors/auth-api-errors';
import { JwtPayload } from './interface/jwt-payload.interface';
import { AdminDocument } from './schemas/admin.schema';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly tenantsService: TenantsService,
    private readonly configService: ConfigService,
  ) {}

  async getSetupStatus(): Promise<SetupStatusDto> {
    const count = await this.authRepository.countAdmins();
    return { hasAdmin: count > 0 };
  }

  async registerInitialAdmin(dto: RegisterAdminDto): Promise<AuthResponseDto> {
    const existingCount = await this.authRepository.countAdmins();
    if (existingCount > 0) {
      authApiError(AuthErrorCode.ADMIN_ALREADY_EXISTS);
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const admin = await this.authRepository.createAdmin({
      email: dto.email,
      passwordHash,
      name: dto.name,
    });

    return this.buildAuthResponse(admin);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const admin = await this.authRepository.findByEmail(dto.email);
    if (!admin) {
      authApiError(AuthErrorCode.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      admin.passwordHash,
    );
    if (!isPasswordValid) {
      authApiError(AuthErrorCode.INVALID_CREDENTIALS);
    }

    return this.buildAuthResponse(admin);
  }

  async getProfile(adminId: string): Promise<AdminProfileDto> {
    const admin = await this.authRepository.findById(adminId);
    if (!admin) {
      authApiError(AuthErrorCode.UNAUTHORIZED);
    }

    return this.toProfileDto(admin);
  }

  async requestTenantOtp(
    dto: TenantRequestOtpDto,
  ): Promise<TenantOtpRequestResponseDto> {
    const tenant = await this.tenantsService.findActiveByIdentifier(
      dto.identifier,
    );
    if (!tenant) {
      authApiError(AuthErrorCode.TENANT_NOT_FOUND_FOR_OTP);
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.authRepository.createOtpCode({
      identifier: dto.identifier,
      tenantId: tenant.id,
      code,
      expiresAt,
    });

    const smtpUser = this.configService.get<string>('SMTP_USER');
    const smtpPass = this.configService.get<string>('SMTP_PASS');

    if (tenant.email && smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        host: this.configService.get<string>('SMTP_HOST') ?? 'smtp.gmail.com',
        port: Number(this.configService.get<string>('SMTP_PORT') ?? 587),
        secure: false,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from:
          this.configService.get<string>('SMTP_FROM') ??
          `RentManager <${smtpUser}>`,
        to: tenant.email,
        subject: 'Your RentManager Verification Code (OTP)',
        html: `<p>Hello ${tenant.name},</p><p>Your 6-digit login verification code is: <strong>${code}</strong></p><p>This code expires in 10 minutes.</p>`,
      });

      return {
        sent: true,
        channel: 'EMAIL',
        maskedTarget: this.maskIdentifier(tenant.email),
      };
    }

    this.logger.log(
      `[DEV OTP] Tenant ${tenant.name} (${dto.identifier}): ${code}`,
    );

    const isProd = this.configService.get<string>('NODE_ENV') === 'production';
    return {
      sent: true,
      channel: 'DEV_CONSOLE',
      maskedTarget: this.maskIdentifier(dto.identifier),
      ...(isProd ? {} : { devOtp: code }),
    };
  }

  async verifyTenantOtp(
    dto: TenantVerifyOtpDto,
  ): Promise<TenantAuthResponseDto> {
    const otpRecord = await this.authRepository.findValidOtp({
      identifier: dto.identifier,
      code: dto.code,
    });
    if (!otpRecord) {
      authApiError(AuthErrorCode.INVALID_OR_EXPIRED_OTP);
    }

    const tenant = await this.tenantsService.findById(otpRecord.tenantId);
    if (!tenant.isActive) {
      authApiError(AuthErrorCode.TENANT_NOT_FOUND_FOR_OTP);
    }

    await this.authRepository.markOtpConsumed(otpRecord._id.toString());

    const payload: JwtPayload = {
      sub: tenant.id,
      role: UserRole.TENANT,
      email: tenant.email,
      name: tenant.name,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      tenant: {
        id: tenant.id,
        name: tenant.name,
        phone: tenant.phone,
        email: tenant.email,
        roomNumber: tenant.roomNumber ?? '',
      },
    };
  }

  private maskIdentifier(value: string): string {
    const trimmed = value.trim();
    if (trimmed.includes('@')) {
      const [local, domain] = trimmed.split('@');
      return `${local.slice(0, 2)}***@${domain}`;
    }
    return `***${trimmed.slice(-4)}`;
  }

  private buildAuthResponse(admin: AdminDocument): AuthResponseDto {
    const payload: JwtPayload = {
      sub: admin._id.toString(),
      role: UserRole.ADMIN,
      email: admin.email,
      name: admin.name,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      admin: this.toProfileDto(admin),
    };
  }

  private toProfileDto(admin: AdminDocument): AdminProfileDto {
    return {
      id: admin._id.toString(),
      email: admin.email,
      name: admin.name,
    };
  }
}
