import { BillResponseDto } from '../../bills/dto/bill-response.dto';
import { ReadingReminderItem } from '../interface/reading-reminder-item.interface';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export function buildReadingReminderEmail(params: {
  to: string;
  houseName: string;
  frontendUrl: string;
  dueTenants: ReadingReminderItem[];
  overdueBills: BillResponseDto[];
  currencySymbol: string;
}): EmailPayload {
  const {
    to,
    houseName,
    frontendUrl,
    dueTenants,
    overdueBills,
    currencySymbol,
  } = params;

  const dueRows = dueTenants
    .map(
      (item) => `
      <tr>
        <td style="padding:8px;border:1px solid #e5e7eb;">Room ${item.roomNumber}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">${item.tenantName} (${item.tenantPhone})</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">${item.lastMeterReading}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">
          <a href="${frontendUrl}/bills/new?tenantId=${item.tenantId}">Add Reading &amp; Generate Bill</a>
        </td>
      </tr>`,
    )
    .join('');

  const overdueRows = overdueBills
    .map(
      (bill) => `
      <tr>
        <td style="padding:8px;border:1px solid #e5e7eb;">${bill.billNumber}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">Room ${bill.roomNumber ?? '-'} - ${bill.tenantName ?? '-'}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">${currencySymbol}${bill.remainingBalance.toFixed(2)}</td>
      </tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:Arial,sans-serif;color:#111827;max-width:640px;">
      <h2>${houseName} - Daily Rent &amp; Meter Reminder</h2>
      ${
        dueTenants.length > 0
          ? `
        <h3>Meter Readings Due Today (${dueTenants.length})</h3>
        <table style="border-collapse:collapse;width:100%;margin-bottom:20px;">
          <thead>
            <tr style="background:#f3f4f6;">
              <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Room</th>
              <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Tenant</th>
              <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Prev Reading</th>
              <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Action</th>
            </tr>
          </thead>
          <tbody>${dueRows}</tbody>
        </table>`
          : ''
      }
      ${
        overdueBills.length > 0
          ? `
        <h3>Overdue Unpaid Bills (${overdueBills.length})</h3>
        <table style="border-collapse:collapse;width:100%;">
          <thead>
            <tr style="background:#fef2f2;">
              <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Bill #</th>
              <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Room / Tenant</th>
              <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Remaining</th>
            </tr>
          </thead>
          <tbody>${overdueRows}</tbody>
        </table>`
          : ''
      }
    </div>
  `;

  return {
    to,
    subject: `[${houseName}] Daily Reminder: ${dueTenants.length} meter reading(s) due, ${overdueBills.length} overdue`,
    html,
  };
}
