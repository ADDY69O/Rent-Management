import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PropertySettingsDocument = HydratedDocument<PropertySettings>;

@Schema({ timestamps: true })
export class PropertySettings {
  @Prop({ required: true, default: 'My Rental Property', trim: true })
  houseName: string;

  @Prop({ default: '', trim: true })
  addressLine1: string;

  @Prop({ default: '', trim: true })
  addressLine2: string;

  @Prop({ default: '', trim: true })
  city: string;

  @Prop({ default: '', trim: true })
  pincode: string;

  @Prop({ default: '', trim: true })
  ownerName: string;

  @Prop({ default: '', trim: true })
  contactPhone: string;

  @Prop({ default: '' })
  globalQrImageUrl: string;

  @Prop({ default: '', trim: true })
  upiId: string;

  @Prop({ default: '', trim: true })
  reminderEmail: string;

  @Prop({ default: 5 })
  overdueReminderDays: number;

  @Prop({ default: '₹', trim: true })
  currencySymbol: string;
}

export const PropertySettingsSchema =
  SchemaFactory.createForClass(PropertySettings);
