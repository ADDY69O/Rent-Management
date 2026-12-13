import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateTenantDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : (value as string)))
  @IsEmail()
  email?: string;

  @IsMongoId()
  roomId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(31)
  billingDayOfMonth: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  monthlyRent?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  electricityRatePerUnit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  securityDeposit?: number;

  @IsDateString()
  moveInDate: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  initialMeterReading?: number;

  @IsOptional()
  @IsString()
  initialMeterPhotoUrl?: string;

  @IsOptional()
  @IsString()
  kycDocumentUrl?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
