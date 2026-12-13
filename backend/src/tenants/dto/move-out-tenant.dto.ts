import { IsDateString, IsOptional } from 'class-validator';

export class MoveOutTenantDto {
  @IsOptional()
  @IsDateString()
  moveOutDate?: string;
}
