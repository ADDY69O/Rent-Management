import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TenantDocument = HydratedDocument<Tenant>;

@Schema({ timestamps: true })
export class Tenant {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ default: '', lowercase: true, trim: true })
  email: string;

  @Prop({ type: Types.ObjectId, ref: 'Room', required: true })
  roomId: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 31 })
  billingDayOfMonth: number;

  @Prop({ required: true, min: 0 })
  monthlyRent: number;

  @Prop({ required: true, min: 0 })
  electricityRatePerUnit: number;

  @Prop({ default: 0, min: 0 })
  securityDeposit: number;

  @Prop({ required: true })
  moveInDate: Date;

  @Prop({ type: Date, default: null })
  moveOutDate: Date | null;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0, min: 0 })
  lastMeterReading: number;

  @Prop({ default: '' })
  lastMeterPhotoUrl: string;

  @Prop({ default: '' })
  kycDocumentUrl: string;

  @Prop({ default: '', trim: true })
  notes: string;
}

export const TenantSchema = SchemaFactory.createForClass(Tenant);
