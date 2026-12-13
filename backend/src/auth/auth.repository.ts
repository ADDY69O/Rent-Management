import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin, AdminDocument } from './schemas/admin.schema';
import { OtpCode, OtpCodeDocument } from './schemas/otp-code.schema';

@Injectable()
export class AuthRepository {
  constructor(
    @InjectModel(Admin.name)
    private readonly adminModel: Model<AdminDocument>,
    @InjectModel(OtpCode.name)
    private readonly otpModel: Model<OtpCodeDocument>,
  ) {}

  async countAdmins(): Promise<number> {
    return this.adminModel.countDocuments().exec();
  }

  async findByEmail(email: string): Promise<AdminDocument | null> {
    return this.adminModel.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  async findById(id: string): Promise<AdminDocument | null> {
    return this.adminModel.findById(id).exec();
  }

  async createAdmin(params: {
    email: string;
    passwordHash: string;
    name: string;
  }): Promise<AdminDocument> {
    const created = new this.adminModel(params);
    return created.save();
  }

  async createOtpCode(params: {
    identifier: string;
    tenantId: string;
    code: string;
    expiresAt: Date;
  }): Promise<OtpCodeDocument> {
    await this.otpModel
      .updateMany(
        { identifier: params.identifier.toLowerCase().trim(), consumed: false },
        { consumed: true },
      )
      .exec();

    const created = new this.otpModel({
      ...params,
      identifier: params.identifier.toLowerCase().trim(),
    });
    return created.save();
  }

  async findValidOtp(params: {
    identifier: string;
    code: string;
  }): Promise<OtpCodeDocument | null> {
    return this.otpModel
      .findOne({
        identifier: params.identifier.toLowerCase().trim(),
        code: params.code.trim(),
        consumed: false,
        expiresAt: { $gt: new Date() },
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  async markOtpConsumed(id: string): Promise<void> {
    await this.otpModel.findByIdAndUpdate(id, { consumed: true }).exec();
  }
}
