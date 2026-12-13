import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtPayload } from '../auth/interface/jwt-payload.interface';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantOnlyGuard } from '../auth/roles.guard';
import { TenantPortalDashboardDto } from './dto/tenant-portal-dashboard.dto';
import { TenantPortalService } from './tenant-portal.service';

interface AuthenticatedRequest {
  user: JwtPayload;
}

@UseGuards(JwtAuthGuard, TenantOnlyGuard)
@Controller('tenant-portal')
export class TenantPortalController {
  constructor(private readonly tenantPortalService: TenantPortalService) {}

  @Get('me')
  getMyDashboard(
    @Request() req: AuthenticatedRequest,
  ): Promise<TenantPortalDashboardDto> {
    return this.tenantPortalService.getMyBillingHistory(req.user.sub);
  }
}
