import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import PDFDocument from 'pdfkit';
import { ReceiptPdfData } from './interface/receipt-pdf-data.interface';

@Injectable()
export class PdfService {
  async generateReceiptPdf(data: ReceiptPdfData): Promise<Buffer> {
    const { bill, settings, payments } = data;
    const currencyLabel = this.resolvePdfCurrencyLabel(settings.currencySymbol);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err: Error) => reject(err));

      this.drawHeader(doc, data);
      this.drawMetaBox(doc, data);
      this.drawChargesTable(doc, data, currencyLabel);
      this.drawFormulaBox(doc, data, currencyLabel);
      this.drawMeterPhotosSection(
        doc,
        bill.prevMeterPhotoUrl,
        bill.currMeterPhotoUrl,
        bill.prevMeterReading,
        bill.currMeterReading,
      );
      this.drawPaymentAndQrSection(
        doc,
        data,
        currencyLabel,
        payments.length > 0,
      );

      doc.end();
    });
  }

  private resolvePdfCurrencyLabel(symbol: string | undefined): string {
    if (!symbol || symbol === '₹') {
      return 'Rs';
    }
    return symbol;
  }

  private formatAmount(amount: number, currencyLabel: string): string {
    return `${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ${currencyLabel}`;
  }

  private drawHeader(doc: PDFKit.PDFDocument, data: ReceiptPdfData): void {
    const { settings, bill } = data;

    doc
      .fontSize(20)
      .font('Helvetica-Bold')
      .fillColor('#111827')
      .text(settings.houseName || 'Rent Receipt', 40, 40);

    const addressParts = [
      settings.addressLine1,
      settings.addressLine2,
      [settings.city, settings.pincode].filter(Boolean).join(' - '),
    ].filter(Boolean);

    doc
      .fontSize(9)
      .font('Helvetica')
      .fillColor('#4B5563')
      .text(addressParts.join(', '), 40, 66, { width: 320 });

    if (settings.ownerName || settings.contactPhone) {
      doc.text(
        `Owner: ${settings.ownerName || '-'}  |  Phone: ${settings.contactPhone || '-'}`,
        40,
        doc.y + 3,
      );
    }

    doc
      .fontSize(14)
      .font('Helvetica-Bold')
      .fillColor('#1D4ED8')
      .text('RENT RECEIPT', 380, 40, { align: 'right', width: 175 });

    doc
      .fontSize(9)
      .font('Helvetica')
      .fillColor('#374151')
      .text(`Bill #: ${bill.billNumber}`, 380, 60, {
        align: 'right',
        width: 175,
      })
      .text(`Status: ${bill.status}`, 380, 74, { align: 'right', width: 175 });

    doc
      .moveTo(40, 108)
      .lineTo(555, 108)
      .strokeColor('#E5E7EB')
      .lineWidth(1)
      .stroke();
  }

  private drawMetaBox(doc: PDFKit.PDFDocument, data: ReceiptPdfData): void {
    const { bill } = data;
    const startY = 118;

    doc
      .roundedRect(40, startY, 515, 56, 4)
      .fillColor('#F9FAFB')
      .fill()
      .strokeColor('#E5E7EB')
      .stroke();

    doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold');
    doc.text('Tenant:', 52, startY + 12);
    doc.text('Room No:', 52, startY + 30);
    doc.text('Billing Period:', 290, startY + 12);
    doc.text('Tenant Phone:', 290, startY + 30);

    doc.font('Helvetica').fillColor('#374151');
    doc.text(bill.tenantName || '-', 110, startY + 12);
    doc.text(bill.roomNumber || '-', 110, startY + 30);
    doc.text(
      `${bill.billingPeriodStart.slice(0, 10)} to ${bill.billingPeriodEnd.slice(0, 10)}`,
      375,
      startY + 12,
    );
    doc.text(bill.tenantPhone || '-', 375, startY + 30);

    doc.y = startY + 68;
  }

  private drawChargesTable(
    doc: PDFKit.PDFDocument,
    data: ReceiptPdfData,
    currencyLabel: string,
  ): void {
    const { bill } = data;
    let y = doc.y;

    doc.rect(40, y, 515, 22).fillColor('#1F2937').fill();

    doc
      .fillColor('#FFFFFF')
      .fontSize(9)
      .font('Helvetica-Bold')
      .text('Description', 50, y + 6)
      .text('Amount', 430, y + 6, { width: 115, align: 'right' });

    y += 22;

    const rows: Array<{ label: string; amount: string; bold?: boolean }> = [
      {
        label: 'Base Monthly Rent',
        amount: this.formatAmount(bill.baseRent, currencyLabel),
      },
      {
        label: `Electricity (${bill.prevMeterReading} to ${bill.currMeterReading} = ${bill.unitsConsumed} units @ ${bill.ratePerUnit} ${currencyLabel}/unit)`,
        amount: this.formatAmount(bill.electricityCharge, currencyLabel),
      },
    ];

    if (bill.previousBalance !== 0) {
      rows.push({
        label:
          bill.previousBalance < 0
            ? 'Advance Credit Adjusted from Previous Month'
            : 'Previous Month Balance Carried Forward',
        amount: this.formatAmount(bill.previousBalance, currencyLabel),
      });
    }

    for (const extra of bill.extraCharges) {
      rows.push({
        label: extra.label,
        amount: this.formatAmount(extra.amount, currencyLabel),
      });
    }

    rows.push(
      {
        label: 'Total Payable',
        amount: this.formatAmount(bill.totalPayable, currencyLabel),
        bold: true,
      },
      {
        label: 'Paid Amount',
        amount: this.formatAmount(bill.paidAmount, currencyLabel),
      },
      {
        label:
          bill.remainingBalance < 0
            ? 'Advance Credit (Carried to Next Month)'
            : 'Remaining Balance',
        amount: this.formatAmount(
          Math.abs(bill.remainingBalance),
          currencyLabel,
        ),
        bold: true,
      },
    );

    for (const row of rows) {
      doc.rect(40, y, 515, 22).strokeColor('#E5E7EB').stroke();

      doc
        .fillColor('#111827')
        .font(row.bold ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(9)
        .text(row.label, 50, y + 6, { width: 375 })
        .text(row.amount, 430, y + 6, { width: 115, align: 'right' });

      y += 22;
    }

    doc.y = y + 10;
  }

  private drawFormulaBox(
    doc: PDFKit.PDFDocument,
    data: ReceiptPdfData,
    currencyLabel: string,
  ): void {
    const { bill } = data;
    const startY = doc.y;

    doc
      .roundedRect(40, startY, 515, 58, 4)
      .fillColor('#EFF6FF')
      .fill()
      .strokeColor('#BFDBFE')
      .stroke();

    doc
      .fontSize(9)
      .font('Helvetica-Bold')
      .fillColor('#1E3A8A')
      .text('Calculation Formula', 52, startY + 8);

    const unitsExpr = bill.isMeterReset
      ? `Meter Reset: ${bill.currMeterReading} units`
      : `Units = Current (${bill.currMeterReading}) - Previous (${bill.prevMeterReading}) = ${bill.unitsConsumed} units`;

    const elecExpr = `Electricity = ${bill.unitsConsumed} units x ${bill.ratePerUnit} ${currencyLabel} = ${this.formatAmount(bill.electricityCharge, currencyLabel)}`;

    const extraSum = bill.extraCharges.reduce((s, c) => s + c.amount, 0);
    const totalExpr = `Total = Rent (${this.formatAmount(bill.baseRent, currencyLabel)}) + Electricity (${this.formatAmount(bill.electricityCharge, currencyLabel)}) + Prev Bal (${this.formatAmount(bill.previousBalance, currencyLabel)})${extraSum !== 0 ? ` + Extra (${this.formatAmount(extraSum, currencyLabel)})` : ''} = ${this.formatAmount(bill.totalPayable, currencyLabel)}`;

    doc
      .fontSize(8)
      .font('Helvetica')
      .fillColor('#1E40AF')
      .text(`${unitsExpr}   |   ${elecExpr}`, 52, startY + 23, { width: 490 })
      .text(totalExpr, 52, startY + 37, { width: 490 });

    doc.y = startY + 70;
  }

  private drawMeterPhotosSection(
    doc: PDFKit.PDFDocument,
    prevUrl: string,
    currUrl: string,
    prevReading: number,
    currReading: number,
  ): void {
    const startY = doc.y;
    const prevPath = this.resolveLocalUploadPath(prevUrl);
    const currPath = this.resolveLocalUploadPath(currUrl);

    if (!prevPath && !currPath) {
      return;
    }

    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .fillColor('#111827')
      .text('Electric Meter Readings (Photo Proof)', 40, startY);

    const boxY = startY + 18;
    const boxWidth = 248;
    const boxHeight = 135;

    doc
      .roundedRect(40, boxY, boxWidth, boxHeight, 4)
      .strokeColor('#E5E7EB')
      .stroke();
    doc
      .roundedRect(307, boxY, boxWidth, boxHeight, 4)
      .strokeColor('#E5E7EB')
      .stroke();

    doc
      .fontSize(8)
      .font('Helvetica-Bold')
      .fillColor('#374151')
      .text(`Previous Month Meter (${prevReading})`, 48, boxY + 8);

    if (prevPath) {
      try {
        doc.image(prevPath, 48, boxY + 22, {
          fit: [boxWidth - 16, boxHeight - 30],
          align: 'center',
          valign: 'center',
        });
      } catch {
        doc.font('Helvetica').text('Photo unavailable', 48, boxY + 56);
      }
    } else {
      doc.font('Helvetica').text('No previous photo', 48, boxY + 56);
    }

    doc
      .fontSize(8)
      .font('Helvetica-Bold')
      .fillColor('#374151')
      .text(`Current Month Meter (${currReading})`, 315, boxY + 8);

    if (currPath) {
      try {
        doc.image(currPath, 315, boxY + 22, {
          fit: [boxWidth - 16, boxHeight - 30],
          align: 'center',
          valign: 'center',
        });
      } catch {
        doc.font('Helvetica').text('Photo unavailable', 315, boxY + 56);
      }
    } else {
      doc.font('Helvetica').text('No current photo', 315, boxY + 56);
    }

    doc.y = boxY + boxHeight + 16;
  }

  private drawPaymentAndQrSection(
    doc: PDFKit.PDFDocument,
    data: ReceiptPdfData,
    currencyLabel: string,
    hasPayments: boolean,
  ): void {
    const { settings, payments, bill } = data;
    const startY = Math.min(doc.y, 645);
    const qrPath = this.resolveLocalUploadPath(settings.globalQrImageUrl);

    if (qrPath) {
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#111827')
        .text('Scan & Pay Rent', 40, startY);

      try {
        doc.image(qrPath, 40, startY + 16, { fit: [100, 100] });
      } catch {
        doc.fontSize(8).text('QR image unavailable', 40, startY + 30);
      }

      if (settings.upiId) {
        doc
          .fontSize(8)
          .font('Helvetica')
          .fillColor('#374151')
          .text(`UPI ID: ${settings.upiId}`, 40, startY + 122);
      }
    }

    const rightX = qrPath ? 175 : 40;
    if (hasPayments) {
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#111827')
        .text('Payment History', rightX, startY);

      let py = startY + 18;
      for (const payment of payments.slice(0, 5)) {
        doc
          .fontSize(8)
          .font('Helvetica')
          .fillColor('#374151')
          .text(
            `${payment.paidAt.slice(0, 10)}  |  ${payment.method}  |  ${this.formatAmount(payment.amount, currencyLabel)}${payment.referenceNote ? ` (${payment.referenceNote})` : ''}`,
            rightX,
            py,
          );
        py += 14;
      }
    } else if (bill.notes) {
      doc
        .fontSize(9)
        .font('Helvetica-Bold')
        .fillColor('#111827')
        .text('Notes:', rightX, startY);
      doc
        .fontSize(8)
        .font('Helvetica')
        .fillColor('#4B5563')
        .text(bill.notes, rightX, startY + 14, { width: 350 });
    }
  }

  private resolveLocalUploadPath(urlOrPath: string): string | null {
    if (!urlOrPath) {
      return null;
    }
    const cleanPath = urlOrPath.startsWith('/')
      ? urlOrPath.slice(1)
      : urlOrPath;
    const fullPath = path.join(process.cwd(), cleanPath);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
    return null;
  }
}
