import { Injectable } from '@nestjs/common';
import { BillsService } from '../bills/bills.service';
import { SettingsService } from '../settings/settings.service';
import { TenantsService } from '../tenants/tenants.service';
import { TenantPortalDashboardDto } from './dto/tenant-portal-dashboard.dto';

@Injectable()
export class TenantPortalService {
  constructor(
    private readonly tenantsService: TenantsService,
    private readonly billsService: BillsService,
    private readonly settingsService: SettingsService,
  ) {}

  async getMyBillingHistory(
    tenantId: string,
  ): Promise<TenantPortalDashboardDto> {
    const [tenant, billsResult, settings] = await Promise.all([
      this.tenantsService.findById(tenantId),
      this.billsService.findAll({ tenantId, offset: 0, limit: 100 }),
      this.settingsService.getSettings(),
    ]);

    const houseAddress = [
      settings.addressLine1,
      settings.addressLine2,
      [settings.city, settings.pincode].filter(Boolean).join(' - '),
    ]
      .filter(Boolean)
      .join(', ');

    return {
      tenant,
      currencySymbol: settings.currencySymbol,
      houseName: settings.houseName,
      houseAddress,
      ownerName: settings.ownerName,
      ownerPhone: settings.contactPhone,
      bills: billsResult.items,
    };
  }
}
