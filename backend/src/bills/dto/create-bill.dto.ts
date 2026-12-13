import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ExtraChargeDto } from './extra-charge.dto';

export class CreateBillDto {
  @IsMongoId()
  tenantId: string;

  @IsDateString()
  billingPeriodStart: string;

  @IsDateString()
  billingPeriodEnd: string;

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

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  currMeterReading: number;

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
