import { Injectable } from '@nestjs/common';
import { BillsService } from '../bills/bills.service';
import { BillStatus } from '../bills/enums/bill-status.enum';
import { NotificationsService } from '../notifications/notifications.service';
import { RoomsService } from '../rooms/rooms.service';
import { DashboardSummaryDto } from './dto/dashboard-summary.dto';

@Injectable()
export class DashboardService {
  constructor(
    private readonly roomsService: RoomsService,
    private readonly billsService: BillsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getSummary(): Promise<DashboardSummaryDto> {
    const [rooms, billing, upcomingReadings, unpaidResult, partialResult] =
      await Promise.all([
        this.roomsService.getRoomStats(),
        this.billsService.getAggregateStats(),
        this.notificationsService.getUpcomingReadings(3),
        this.billsService.findAll({
          status: BillStatus.UNPAID,
          offset: 0,
          limit: 5,
        }),
        this.billsService.findAll({
          status: BillStatus.PARTIAL,
          offset: 0,
          limit: 5,
        }),
      ]);

    const recentUnpaidBills = [...unpaidResult.items, ...partialResult.items]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6);

    return {
      rooms,
      billing,
      upcomingReadings,
      recentUnpaidBills,
    };
  }
}
