import { BillResponseDto } from '../../bills/dto/bill-response.dto';
import { TenantResponseDto } from '../../tenants/dto/tenant-response.dto';

export class TenantPortalDashboardDto {
  tenant: TenantResponseDto;
  currencySymbol: string;
  houseName: string;
  houseAddress: string;
  ownerName: string;
  ownerPhone: string;
  bills: BillResponseDto[];
}
