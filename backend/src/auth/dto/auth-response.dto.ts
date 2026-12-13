export class AdminProfileDto {
  id: string;
  email: string;
  name: string;
}

export class AuthResponseDto {
  accessToken: string;
  admin: AdminProfileDto;
}

export class SetupStatusDto {
  hasAdmin: boolean;
}
