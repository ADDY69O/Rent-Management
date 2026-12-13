import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import * as nodemailer from 'nodemailer';
import { BillsService } from '../bills/bills.service';
import { SettingsService } from '../settings/settings.service';
import { TenantsService } from '../tenants/tenants.service';
import {
  ReadingReminderItem,
  ReminderTriggerResult,
} from './interface/reading-reminder-item.interface';
import { buildReadingReminderEmail } from './mappers/reminder-email.mapper';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly tenantsService: TenantsService,
    private readonly billsService: BillsService,
    private readonly settingsService: SettingsService,
    private readonly configService: ConfigService,
  ) {}

  @Cron('0 9 * * *')
  async handleDailyCron(): Promise<void> {
    await this.triggerDailyReminders();
  }

  async getUpcomingReadings(daysAhead = 3): Promise<ReadingReminderItem[]> {
    const today = new Date();
    const activeTenants = await this.tenantsService.findAllActive();
    const targetDays = new Set<number>();

    for (let offset = 0; offset <= daysAhead; offset += 1) {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      targetDays.add(d.getDate());
    }

    const todayDay = today.getDate();
    const daysInMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
    ).getDate();

    const matching = activeTenants.filter((t) => {
      const clampedDay = Math.min(t.billingDayOfMonth, daysInMonth);
      return targetDays.has(clampedDay) || clampedDay === todayDay;
    });

    const threeDaysAgo = new Date(today);
    threeDaysAgo.setDate(today.getDate() - 3);
    const recentlyBilled = await this.billsService.findRecentBilledTenantIds(
      matching.map((t) => t.id),
      threeDaysAgo,
    );

    return matching
      .filter((t) => !recentlyBilled.has(t.id))
      .map((t) => {
        const clampedDay = Math.min(t.billingDayOfMonth, daysInMonth);
        return {
          tenantId: t.id,
          tenantName: t.name,
          tenantPhone: t.phone,
          roomNumber: t.roomNumber ?? '',
          billingDayOfMonth: t.billingDayOfMonth,
          lastMeterReading: t.lastMeterReading,
          monthlyRent: t.monthlyRent,
          electricityRatePerUnit: t.electricityRatePerUnit,
          isDueToday: clampedDay === todayDay,
        };
      });
  }

  async triggerDailyReminders(): Promise<ReminderTriggerResult> {
    const settings = await this.settingsService.getSettings();
    const upcoming = await this.getUpcomingReadings(0);
    const dueTenants = upcoming.filter((item) => item.isDueToday);

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (settings.overdueReminderDays || 5));
    const overdueBills = await this.billsService.findOverdueUnpaidBills(cutoff);

    if (dueTenants.length === 0 && overdueBills.length === 0) {
      return {
        dueCount: 0,
        overdueCount: 0,
        emailSent: false,
        message: 'No meter readings due today and no overdue bills.',
      };
    }

    if (!settings.reminderEmail) {
      return {
        dueCount: dueTenants.length,
        overdueCount: overdueBills.length,
        emailSent: false,
        message:
          'Reminders found, but no admin reminderEmail is configured in Settings.',
      };
    }

    const smtpUser = this.configService.get<string>('SMTP_USER');
    const smtpPass = this.configService.get<string>('SMTP_PASS');
    if (!smtpUser || !smtpPass) {
      this.logger.warn(
        'SMTP credentials are not configured; skipping email send.',
      );
      return {
        dueCount: dueTenants.length,
        overdueCount: overdueBills.length,
        emailSent: false,
        message:
          'SMTP credentials not configured in backend .env; skipped email dispatch.',
      };
    }

    const transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST') ?? 'smtp.gmail.com',
      port: Number(this.configService.get<string>('SMTP_PORT') ?? 587),
      secure: false,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const payload = buildReadingReminderEmail({
      to: settings.reminderEmail,
      houseName: settings.houseName,
      frontendUrl:
        this.configService.get<string>('FRONTEND_URL') ??
        'http://localhost:5173',
      dueTenants,
      overdueBills,
      currencySymbol: settings.currencySymbol,
    });

    await transporter.sendMail({
      from:
        this.configService.get<string>('SMTP_FROM') ??
        `Rent Management <${smtpUser}>`,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
    });

    return {
      dueCount: dueTenants.length,
      overdueCount: overdueBills.length,
      emailSent: true,
      message: `Reminder email sent to ${settings.reminderEmail}.`,
    };
  }
}
