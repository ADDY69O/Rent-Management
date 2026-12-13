import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { UploadResponseDto } from './dto/upload-response.dto';
import { UploadCategory } from './enums/upload-category.enum';
import { UploadErrorCode } from './enums/upload-error.enum';
import { uploadApiError } from './errors/upload-api-errors';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

@Injectable()
export class UploadsService {
  private readonly uploadsRoot = path.join(process.cwd(), 'uploads');

  saveImage(
    file: Express.Multer.File | undefined,
    categoryParam: string,
  ): UploadResponseDto {
    if (!file) {
      uploadApiError(UploadErrorCode.FILE_REQUIRED);
    }

    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      uploadApiError(UploadErrorCode.INVALID_FILE_TYPE);
    }

    const category = this.parseCategory(categoryParam);
    const targetDir = path.join(this.uploadsRoot, category);
    fs.mkdirSync(targetDir, { recursive: true });

    const ext = path.extname(file.originalname) || '.jpg';
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const fullPath = path.join(targetDir, filename);
    fs.writeFileSync(fullPath, file.buffer);

    return {
      url: `/uploads/${category}/${filename}`,
      filename,
      category,
    };
  }

  private parseCategory(categoryParam: string): UploadCategory {
    const values = Object.values(UploadCategory) as string[];
    if (!values.includes(categoryParam)) {
      uploadApiError(UploadErrorCode.INVALID_CATEGORY);
    }
    return categoryParam as UploadCategory;
  }
}
