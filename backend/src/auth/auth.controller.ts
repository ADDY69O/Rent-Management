import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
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
import { JwtPayload } from './interface/jwt-payload.interface';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AdminOnlyGuard } from './roles.guard';

interface AuthenticatedRequest {
  user: JwtPayload;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('setup-status')
  getSetupStatus(): Promise<SetupStatusDto> {
    return this.authService.getSetupStatus();
  }

  @Post('register-admin')
  registerInitialAdmin(@Body() dto: RegisterAdminDto): Promise<AuthResponseDto> {
    return this.authService.registerInitialAdmin(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard, AdminOnlyGuard)
  @Get('me')
  getProfile(@Request() req: AuthenticatedRequest): Promise<AdminProfileDto> {
    return this.authService.getProfile(req.user.sub);
  }

  @Post('tenant/request-otp')
  requestTenantOtp(
    @Body() dto: TenantRequestOtpDto,
  ): Promise<TenantOtpRequestResponseDto> {
    return this.authService.requestTenantOtp(dto);
  }

  @Post('tenant/verify-otp')
  verifyTenantOtp(
    @Body() dto: TenantVerifyOtpDto,
  ): Promise<TenantAuthResponseDto> {
    return this.authService.verifyTenantOtp(dto);
  }
}
