import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class AuthRefreshTokenDto {
  @IsNotEmpty()
  @IsNumber()
  id?: number;

  @IsNotEmpty()
  @IsString()
  refreshToken?: string;
}
