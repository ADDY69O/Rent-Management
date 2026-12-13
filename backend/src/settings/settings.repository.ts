import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import {
  PropertySettings,
  PropertySettingsDocument,
} from './schemas/property-settings.schema';

@Injectable()
export class SettingsRepository {
  constructor(
    @InjectModel(PropertySettings.name)
    private readonly settingsModel: Model<PropertySettingsDocument>,
  ) {}

  async findOrCreateSingleton(): Promise<PropertySettingsDocument> {
    const existing = await this.settingsModel.findOne().exec();
    if (existing) {
      return existing;
    }
    const created = new this.settingsModel({});
    return created.save();
  }

  async updateSingleton(
    dto: UpdateSettingsDto,
  ): Promise<PropertySettingsDocument> {
    const existing = await this.findOrCreateSingleton();
    Object.assign(existing, dto);
    return existing.save();
  }
}
