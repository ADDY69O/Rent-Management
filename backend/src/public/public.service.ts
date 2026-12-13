import { Injectable } from '@nestjs/common';
import { BillsService } from '../bills/bills.service';
import { PaymentsService } from '../payments/payments.service';
import { PdfService } from '../pdf/pdf.service';
import { SettingsService } from '../settings/settings.service';
import { PublicReceiptResponseDto } from './dto/public-receipt-response.dto';

@Injectable()
export class PublicService {
  constructor(
    private readonly billsService: BillsService,
    private readonly paymentsService: PaymentsService,
    private readonly settingsService: SettingsService,
    private readonly pdfService: PdfService,
  ) {}

  async getReceiptByShareToken(
    shareToken: string,
  ): Promise<PublicReceiptResponseDto> {
    const bill = await this.billsService.findByShareToken(shareToken);
    const [settings, payments, tenantBills] = await Promise.all([
      this.settingsService.getSettings(),
      this.paymentsService.findByBillId(bill.id),
      this.billsService.findAll({
        tenantId: bill.tenantId,
        offset: 0,
        limit: 12,
      }),
    ]);

    const pastBills = tenantBills.items
      .filter((b) => b.id !== bill.id)
      .map((b) => ({
        id: b.id,
        billNumber: b.billNumber,
        billingPeriodStart: b.billingPeriodStart,
        billingPeriodEnd: b.billingPeriodEnd,
        totalPayable: b.totalPayable,
        remainingBalance: b.remainingBalance,
        status: b.status,
        shareToken: b.shareToken,
      }));

    return { bill, settings, payments, pastBills };
  }

  async getReceiptPdfByShareToken(
    shareToken: string,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const bill = await this.billsService.findByShareToken(shareToken);
    const [settings, payments] = await Promise.all([
      this.settingsService.getSettings(),
      this.paymentsService.findByBillId(bill.id),
    ]);

    const buffer = await this.pdfService.generateReceiptPdf({
      bill,
      settings,
      payments,
    });

    return {
      buffer,
      filename: `${bill.billNumber}.pdf`,
    };
  }
}
