import { HttpStatus } from '@nestjs/common';
import { throwApiError } from '../../common/errors/api-errors';
import { ErrorDefinition } from '../../common/errors/error-definition.interface';
import { UploadErrorCode } from '../enums/upload-error.enum';

export const UPLOAD_ERRORS: Record<UploadErrorCode, ErrorDefinition> = {
  [UploadErrorCode.FILE_REQUIRED]: {
    errorCode: 'UPLOAD_400_REQUIRED',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'No file was uploaded.',
    action: 'Select an image file and try again.',
  },
  [UploadErrorCode.INVALID_FILE_TYPE]: {
    errorCode: 'UPLOAD_400_TYPE',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'Only PNG, JPG, JPEG, and WEBP images are supported.',
    action: 'Choose a valid image file.',
  },
  [UploadErrorCode.INVALID_CATEGORY]: {
    errorCode: 'UPLOAD_400_CATEGORY',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'Invalid upload category.',
    action: 'Use meter, qr, or kyc as the upload category.',
  },
};

export function uploadApiError(code: UploadErrorCode): never {
  return throwApiError(UPLOAD_ERRORS, code);
}
