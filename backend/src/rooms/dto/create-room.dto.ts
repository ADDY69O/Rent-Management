import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty()
  roomNumber: string;

  @IsOptional()
  @IsString()
  floor?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  baseRent: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  electricityRatePerUnit: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
