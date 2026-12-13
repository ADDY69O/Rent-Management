import { HttpStatus } from '@nestjs/common';

export interface ErrorDefinition {
  errorCode: string;
  statusCode: HttpStatus;
  message: string;
  action: string;
}
