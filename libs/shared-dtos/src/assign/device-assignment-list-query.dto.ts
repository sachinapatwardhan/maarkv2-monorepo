import { DeviceAssignmentStatus } from './device-assignment-status.enum';

export class DeviceAssignmentListQueryDto {
  page?: number;
  pageSize?: number;
  search?: string;
  appId?: number | null;
  appName?: string | null;
  agentId?: number | null;
  sortField?: string;
  sortDirection?: 'ASC' | 'DESC';
  assignmentStatus?: DeviceAssignmentStatus;
}
