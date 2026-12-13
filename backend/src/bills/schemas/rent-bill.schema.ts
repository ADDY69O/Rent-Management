import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { BillStatus } from '../enums/bill-status.enum';

export type RentBillDocument = HydratedDocument<RentBill>;

@Schema({ _id: false })
export class ExtraChargeItem {
  @Prop({ required: true, trim: true })
  label: string;

  @Prop({ required: true })
  amount: number;
}

export const ExtraChargeItemSchema =
  SchemaFactory.createForClass(ExtraChargeItem);

@Schema({ timestamps: true })
export class RentBill {
  @Prop({ required: true, unique: true, trim: true })
  billNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'Room', required: true })
  roomId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true })
  billingPeriodStart: Date;

  @Prop({ required: true })
  billingPeriodEnd: Date;

  @Prop({ required: true, min: 0 })
  baseRent: number;

  @Prop({ required: true, min: 0 })
  prevMeterReading: number;

  @Prop({ default: '' })
  prevMeterPhotoUrl: string;

  @Prop({ required: true, min: 0 })
  currMeterReading: number;

  @Prop({ default: '' })
  currMeterPhotoUrl: string;

  @Prop({ default: false })
  isMeterReset: boolean;

  @Prop({ required: true, min: 0 })
  unitsConsumed: number;

  @Prop({ required: true, min: 0 })
  ratePerUnit: number;

  @Prop({ required: true, min: 0 })
  electricityCharge: number;

  @Prop({ default: 0 })
  previousBalance: number;

  @Prop({ type: [ExtraChargeItemSchema], default: [] })
  extraCharges: ExtraChargeItem[];

  @Prop({ required: true })
  totalPayable: number;

  @Prop({ default: 0, min: 0 })
  paidAmount: number;

  @Prop({ required: true })
  remainingBalance: number;

  @Prop({
    type: String,
    enum: Object.values(BillStatus),
    default: BillStatus.UNPAID,
  })
  status: BillStatus;

  @Prop({ required: true, unique: true })
  shareToken: string;

  @Prop({ default: '', trim: true })
  notes: string;
}

export const RentBillSchema = SchemaFactory.createForClass(RentBill);
