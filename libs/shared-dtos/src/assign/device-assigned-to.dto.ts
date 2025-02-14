import { IsArray, IsInt, IsNotEmpty } from 'class-validator';

export class DeviceAssignedToDto {
  deviceId?: string;
  entityName?: number|null |undefined;
  appName?: string;
}
