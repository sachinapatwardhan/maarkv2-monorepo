import { DeviceAssignmentAgentDto } from './device-assignment-agent.dto';
import { DeviceAssignmentStatus } from './device-assignment-status.enum';

export class DeviceAssignmentListItemDto {
  id?: number;
  deviceId?: string;
  imei?: string;
  type?: string | null;
  version?: string | null;
  country?: string | null;
  simSerial?: string | null;
  phoneNumber?: string | null;
  telcoName?: string | null;
  appId?: number | null;
  appName?: string | null;
  createdAt?: Date | null;
  createdBy?: string | null;
  assignedAgent?: DeviceAssignmentAgentDto | null;
  assignmentStatus?: DeviceAssignmentStatus;
  isAssignable?: boolean;
}
