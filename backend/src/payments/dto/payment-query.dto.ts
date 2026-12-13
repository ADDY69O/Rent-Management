import { IsMongoId, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class PaymentQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsMongoId()
  billId?: string;

  @IsOptional()
  @IsMongoId()
  tenantId?: string;
}
