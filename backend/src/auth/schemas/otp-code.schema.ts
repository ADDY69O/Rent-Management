import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OtpCodeDocument = HydratedDocument<OtpCode>;

@Schema({ timestamps: true })
export class OtpCode {
  @Prop({ required: true, trim: true, lowercase: true })
  identifier: string;

  @Prop({ required: true })
  tenantId: string;

  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  expiresAt: Date;

  @Prop({ default: false })
  consumed: boolean;
}

export const OtpCodeSchema = SchemaFactory.createForClass(OtpCode);
