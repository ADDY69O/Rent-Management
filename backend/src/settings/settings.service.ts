import { Injectable } from '@nestjs/common';
import { SettingsResponseDto } from './dto/settings-response.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { PropertySettingsDocument } from './schemas/property-settings.schema';
import { SettingsRepository } from './settings.repository';

@Injectable()
export class SettingsService {
  constructor(private readonly settingsRepository: SettingsRepository) {}

  async getSettings(): Promise<SettingsResponseDto> {
    const doc = await this.settingsRepository.findOrCreateSingleton();
    return this.toDto(doc);
  }

  async updateSettings(dto: UpdateSettingsDto): Promise<SettingsResponseDto> {
    const doc = await this.settingsRepository.updateSingleton(dto);
    return this.toDto(doc);
  }

  private toDto(doc: PropertySettingsDocument): SettingsResponseDto {
    return {
      id: doc._id.toString(),
      houseName: doc.houseName,
      addressLine1: doc.addressLine1,
      addressLine2: doc.addressLine2,
      city: doc.city,
      pincode: doc.pincode,
      ownerName: doc.ownerName,
      contactPhone: doc.contactPhone,
      globalQrImageUrl: doc.globalQrImageUrl,
      upiId: doc.upiId,
      reminderEmail: doc.reminderEmail,
      overdueReminderDays: doc.overdueReminderDays,
      currencySymbol: doc.currencySymbol,
    };
  }
}
