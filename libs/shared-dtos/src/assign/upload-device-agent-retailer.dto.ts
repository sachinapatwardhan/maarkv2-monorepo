import { IsNotEmpty, IsString, IsNumber } from 'class-validator';
export class UploadDeviceAgentRetailerDto {
  @IsNotEmpty()
  @IsString()
  deviceId?: string;

  @IsNotEmpty()
  @IsNumber()
  idApp?: number;

  @IsNotEmpty()
  @IsNumber()
  agentId?: number;

  @IsNotEmpty()
  @IsNumber()
  retailerId?: number;

}
