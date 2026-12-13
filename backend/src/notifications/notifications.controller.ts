import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminOnlyGuard } from '../auth/roles.guard';
import {
  ReadingReminderItem,
  ReminderTriggerResult,
} from './interface/reading-reminder-item.interface';
import { NotificationsService } from './notifications.service';

@UseGuards(JwtAuthGuard, AdminOnlyGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('upcoming-readings')
  getUpcomingReadings(): Promise<ReadingReminderItem[]> {
    return this.notificationsService.getUpcomingReadings(3);
  }

  @Post('trigger-reminders')
  triggerDailyReminders(): Promise<ReminderTriggerResult> {
    return this.notificationsService.triggerDailyReminders();
  }
}
