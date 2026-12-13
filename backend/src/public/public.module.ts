import { Module } from '@nestjs/common';
import { BillsModule } from '../bills/bills.module';
import { PaymentsModule } from '../payments/payments.module';
import { PdfModule } from '../pdf/pdf.module';
import { SettingsModule } from '../settings/settings.module';
import { PublicController } from './public.controller';
import { PublicService } from './public.service';

@Module({
  imports: [BillsModule, PaymentsModule, SettingsModule, PdfModule],
  controllers: [PublicController],
  providers: [PublicService],
})
export class PublicModule {}
