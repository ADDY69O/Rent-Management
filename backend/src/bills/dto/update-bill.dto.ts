import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ExtraChargeDto } from './extra-charge.dto';

export class UpdateBillDto {
  @IsOptional()
  @IsDateString()
  billingPeriodStart?: string;

  @IsOptional()
  @IsDateString()
  billingPeriodEnd?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  baseRent?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  prevMeterReading?: number;

  @IsOptional()
  @IsString()
  prevMeterPhotoUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  currMeterReading?: number;

  @IsOptional()
  @IsString()
  currMeterPhotoUrl?: string;

  @IsOptional()
  @IsBoolean()
  isMeterReset?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ratePerUnit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  previousBalance?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExtraChargeDto)
  extraCharges?: ExtraChargeDto[];

  @IsOptional()
  @IsString()
  notes?: string;
}
