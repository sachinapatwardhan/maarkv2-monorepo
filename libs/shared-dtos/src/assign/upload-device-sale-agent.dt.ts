import { IsNotEmpty, IsString, IsNumber } from 'class-validator';
export class UploadDeviceSalesAgentDto {
  @IsNotEmpty()
  @IsString()
  imei?: string;

  @IsNotEmpty()
  @IsString()
  email?: string;

  @IsNotEmpty()
  @IsNumber()
  idApp?: number;

}
