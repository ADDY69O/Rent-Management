import { HttpStatus } from '@nestjs/common';
import { throwApiError } from '../../common/errors/api-errors';
import { ErrorDefinition } from '../../common/errors/error-definition.interface';
import { RoomErrorCode } from '../enums/room-error.enum';

export const ROOM_ERRORS: Record<RoomErrorCode, ErrorDefinition> = {
  [RoomErrorCode.ROOM_NOT_FOUND]: {
    errorCode: 'ROOM_404',
    statusCode: HttpStatus.NOT_FOUND,
    message: 'Room not found.',
    action: 'Check the room ID and try again.',
  },
  [RoomErrorCode.ROOM_NUMBER_EXISTS]: {
    errorCode: 'ROOM_409_NUMBER',
    statusCode: HttpStatus.CONFLICT,
    message: 'A room with this room number already exists.',
    action: 'Choose a different room number.',
  },
  [RoomErrorCode.ROOM_OCCUPIED_CANNOT_DELETE]: {
    errorCode: 'ROOM_400_OCCUPIED',
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'Cannot delete an occupied room.',
    action: 'Move out the current tenant before deleting this room.',
  },
};

export function roomApiError(code: RoomErrorCode): never {
  return throwApiError(ROOM_ERRORS, code);
}
