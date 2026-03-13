import { DeviceAssignmentImportRowResultDto } from './device-assignment-import-row-result.dto';

export class DeviceAssignmentImportResultDto {
  totalRows?: number;
  successCount?: number;
  failureCount?: number;
  results?: DeviceAssignmentImportRowResultDto[];
}
