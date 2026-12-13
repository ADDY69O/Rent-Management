import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { RoomStatus } from '../enums/room-status.enum';

export type RoomDocument = HydratedDocument<Room>;

@Schema({ timestamps: true })
export class Room {
  @Prop({ required: true, unique: true, trim: true })
  roomNumber: string;

  @Prop({ default: '', trim: true })
  floor: string;

  @Prop({ required: true, min: 0 })
  baseRent: number;

  @Prop({ required: true, min: 0 })
  electricityRatePerUnit: number;

  @Prop({
    type: String,
    enum: Object.values(RoomStatus),
    default: RoomStatus.VACANT,
  })
  status: RoomStatus;

  @Prop({ type: Types.ObjectId, ref: 'Tenant', default: null })
  currentTenantId: Types.ObjectId | null;

  @Prop({ default: '', trim: true })
  notes: string;
}

export const RoomSchema = SchemaFactory.createForClass(Room);
