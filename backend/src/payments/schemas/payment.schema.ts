import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { PaymentMethod } from '../enums/payment-method.enum';

export type PaymentDocument = HydratedDocument<Payment>;

@Schema({ timestamps: true })
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'RentBill', required: true })
  billId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true, min: 0.01 })
  amount: number;

  @Prop({
    type: String,
    enum: Object.values(PaymentMethod),
    default: PaymentMethod.UPI,
  })
  method: PaymentMethod;

  @Prop({ default: '', trim: true })
  referenceNote: string;

  @Prop({ required: true })
  paidAt: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
