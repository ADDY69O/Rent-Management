import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateRoomDto } from './dto/create-room.dto';
import { RoomQueryDto } from './dto/room-query.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomStatus } from './enums/room-status.enum';
import { Room, RoomDocument } from './schemas/room.schema';

@Injectable()
export class RoomsRepository {
  constructor(
    @InjectModel(Room.name)
    private readonly roomModel: Model<RoomDocument>,
  ) {}

  async findAll(query: RoomQueryDto): Promise<{ items: RoomDocument[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (query.status) {
      filter.status = query.status;
    }
    if (query.search) {
      filter.roomNumber = { $regex: query.search.trim(), $options: 'i' };
    }

    const [items, total] = await Promise.all([
      this.roomModel
        .find(filter)
        .sort({ roomNumber: 1 })
        .skip(query.offset)
        .limit(query.limit)
        .exec(),
      this.roomModel.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async findById(id: string): Promise<RoomDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.roomModel.findById(id).exec();
  }

  async findByIds(ids: string[]): Promise<RoomDocument[]> {
    const validIds = ids.filter((id) => Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return [];
    }
    return this.roomModel.find({ _id: { $in: validIds } }).exec();
  }

  async findByRoomNumber(roomNumber: string): Promise<RoomDocument | null> {
    return this.roomModel.findOne({ roomNumber: roomNumber.trim() }).exec();
  }

  async create(dto: CreateRoomDto): Promise<RoomDocument> {
    const created = new this.roomModel(dto);
    return created.save();
  }

  async updateById(id: string, dto: UpdateRoomDto): Promise<RoomDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.roomModel.findByIdAndUpdate(id, dto, { new: true }).exec();
  }

  async setOccupancy(params: {
    roomId: string;
    status: RoomStatus;
    tenantId: string | null;
  }): Promise<RoomDocument | null> {
    if (!Types.ObjectId.isValid(params.roomId)) {
      return null;
    }
    return this.roomModel
      .findByIdAndUpdate(
        params.roomId,
        {
          status: params.status,
          currentTenantId: params.tenantId
            ? new Types.ObjectId(params.tenantId)
            : null,
        },
        { new: true },
      )
      .exec();
  }

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await this.roomModel.findByIdAndDelete(id).exec();
    return Boolean(res);
  }

  async countByStatus(): Promise<{ total: number; occupied: number; vacant: number }> {
    const [total, occupied] = await Promise.all([
      this.roomModel.countDocuments().exec(),
      this.roomModel.countDocuments({ status: RoomStatus.OCCUPIED }).exec(),
    ]);
    return { total, occupied, vacant: total - occupied };
  }
}
