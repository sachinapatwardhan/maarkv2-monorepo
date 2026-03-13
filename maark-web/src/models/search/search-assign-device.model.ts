import { DeviceAssignmentStatus } from '@bugz-mono/shared-dtos';

export class SearchAssignDeviceModel {
  appId?: number | null = null;
  appName?: string;
  search?: string = '';
  agentId?: number | null = null;
  agentLabel?: string;
  assignmentStatus: DeviceAssignmentStatus = DeviceAssignmentStatus.ALL;
  close?: boolean = false;
}
