export class DeviceAssignmentImportRowResultDto {
  rowNumber?: number;
  imei?: string;
  deviceId?: string | null;
  agentUsername?: string;
  status?: 'SUCCESS' | 'FAILED' | 'SKIPPED';
  message?: string;
}
