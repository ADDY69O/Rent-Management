import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RoomsModule } from '../rooms/rooms.module';
import { TenantsModule } from '../tenants/tenants.module';
import { BillsController } from './bills.controller';
import { BillsRepository } from './bills.repository';
import { BillsService } from './bills.service';
import { RentBill, RentBillSchema } from './schemas/rent-bill.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RentBill.name, schema: RentBillSchema },
    ]),
    TenantsModule,
    RoomsModule,
  ],
  controllers: [BillsController],
  providers: [BillsRepository, BillsService],
  exports: [BillsService],
})
export class BillsModule {}
