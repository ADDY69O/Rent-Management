import { HttpStatus } from '@nestjs/common';
import { throwApiError } from '../../common/errors/api-errors';
import { ErrorDefinition } from '../../common/errors/error-definition.interface';
import { BillErrorCode } from '../enums/bill-error.enum';

export const BILL_ERRORS: Record<BillErrorCode, ErrorDefinition> = {
  [BillErrorCode.BILL_NOT_FOUND]: {
    errorCode: 'BILL_404',
    statusCode: HttpStatus.NOT_FOUND,
    message: 'Rent bill not found.',
    action: 'Verify the bill ID or share link and try again.',
  },
  [BillErrorCode.INVALID_METER_READING]: {
    errorCode: 'BILL_400_METER',
    statusCode: HttpStatus.BAD_REQUEST,
    message:
      'Current meter reading cannot be less than previous meter reading unless meter reset is enabled.',
    action:
      'Correct the current meter reading or enable the meter reset option.',
  },
  [BillErrorCode.CANNOT_DELETE_PAID_BILL]: {
    errorCode: 'BILL_400_DELETE_PAID',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'Cannot delete a bill that already has recorded payments.',
    action: 'Keep the bill for ledger accuracy.',
  },
};

export function billApiError(code: BillErrorCode): never {
  return throwApiError(BILL_ERRORS, code);
}
