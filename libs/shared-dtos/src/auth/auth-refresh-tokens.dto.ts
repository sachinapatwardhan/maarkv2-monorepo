import { IsNotEmpty, IsString } from 'class-validator';

export class AuthRefreshTokensDto {
  @IsNotEmpty()
  @IsString()
  refreshToken!: string;
}
