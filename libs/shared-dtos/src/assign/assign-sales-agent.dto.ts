import { IsArray, IsInt, IsNotEmpty } from 'class-validator';

export class AssignDeviceDto {
  @IsNotEmpty()
  deviceIds?: string;

  @IsInt()
  @IsNotEmpty()
  entityId?: number|null |undefined;
}
