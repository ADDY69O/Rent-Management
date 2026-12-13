import { Controller, Get, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PublicReceiptResponseDto } from './dto/public-receipt-response.dto';
import { PublicService } from './public.service';

@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('bills/:shareToken')
  getReceipt(
    @Param('shareToken') shareToken: string,
  ): Promise<PublicReceiptResponseDto> {
    return this.publicService.getReceiptByShareToken(shareToken);
  }

  @Get('bills/:shareToken/pdf')
  async downloadReceiptPdf(
    @Param('shareToken') shareToken: string,
    @Res() res: Response,
  ): Promise<void> {
    const { buffer, filename } =
      await this.publicService.getReceiptPdfByShareToken(shareToken);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.send(buffer);
  }
}
