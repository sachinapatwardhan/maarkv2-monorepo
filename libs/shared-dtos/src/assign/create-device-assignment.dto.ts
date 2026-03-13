import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDeviceAssignmentDto {
  @IsString()
  @IsNotEmpty()
  deviceId!: string;

  @IsInt()
  agentId!: number;

  @IsOptional()
  @IsInt()
  appId?: number | null;

  @IsOptional()
  @IsString()
  appName?: string | null;
}
