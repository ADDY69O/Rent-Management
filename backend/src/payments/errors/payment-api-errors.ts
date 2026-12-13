import { HttpStatus } from '@nestjs/common';
import { throwApiError } from '../../common/errors/api-errors';
import { ErrorDefinition } from '../../common/errors/error-definition.interface';
import { PaymentErrorCode } from '../enums/payment-error.enum';

export const PAYMENT_ERRORS: Record<PaymentErrorCode, ErrorDefinition> = {
  [PaymentErrorCode.PAYMENT_NOT_FOUND]: {
    errorCode: 'PAYMENT_404',
    statusCode: HttpStatus.NOT_FOUND,
    message: 'Payment record not found.',
    action: 'Check the payment ID and try again.',
  },
  [PaymentErrorCode.INVALID_PAYMENT_AMOUNT]: {
    errorCode: 'PAYMENT_400_AMOUNT',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'Payment amount must be greater than zero.',
    action: 'Enter a positive payment amount.',
  },
};

export function paymentApiError(code: PaymentErrorCode): never {
  return throwApiError(PAYMENT_ERRORS, code);
}
