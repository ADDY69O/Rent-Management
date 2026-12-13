import { IsNotEmpty, IsString, Length } from 'class-validator';

export class TenantRequestOtpDto {
  @IsString()
  @IsNotEmpty()
  identifier: string;
}

export class TenantVerifyOtpDto {
  @IsString()
  @IsNotEmpty()
  identifier: string;

  @IsString()
  @Length(6, 6)
  code: string;
}

export class TenantOtpRequestResponseDto {
  sent: boolean;
  channel: 'EMAIL' | 'DEV_CONSOLE';
  maskedTarget: string;
  devOtp?: string;
}

export class TenantAuthResponseDto {
  accessToken: string;
  tenant: {
    id: string;
    name: string;
    phone: string;
    email: string;
    roomNumber: string;
  };
}
