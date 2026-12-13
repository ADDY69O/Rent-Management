import { BillResponseDto } from '../../bills/dto/bill-response.dto';
import { ReadingReminderItem } from '../../notifications/interface/reading-reminder-item.interface';

export class DashboardSummaryDto {
  rooms: {
    total: number;
    occupied: number;
    vacant: number;
  };
  billing: {
    totalBilled: number;
    totalCollected: number;
    totalPending: number;
    unpaidCount: number;
  };
  upcomingReadings: ReadingReminderItem[];
  recentUnpaidBills: BillResponseDto[];
}
