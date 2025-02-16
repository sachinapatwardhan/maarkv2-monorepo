import { IsNotEmpty, IsString, IsNumber } from 'class-validator';
export class UploadDeviceDistributorDto {
  @IsNotEmpty()
  @IsString()
  deviceId?: string;

  @IsNotEmpty()
  @IsNumber()
  idApp?: number;

  @IsNotEmpty()
  @IsNumber()
  idDistributor?: number;

}
