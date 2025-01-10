import { IsNotEmpty, IsString, IsNumber } from 'class-validator';
export class UploadDeviceDto {
  @IsNotEmpty()
  @IsString()
  imei?: string;

  @IsNotEmpty()
  @IsString()
  simSerialNumber?: string;

  @IsNotEmpty()
  @IsString()
  simPhoneNo?: string;

  @IsNotEmpty()
  @IsString()
  version?: string;

  @IsNotEmpty()
  @IsString()
  deviceType?: string;

  @IsNotEmpty()
  @IsNumber()
  countryId?: number;

  username?: string;
}

