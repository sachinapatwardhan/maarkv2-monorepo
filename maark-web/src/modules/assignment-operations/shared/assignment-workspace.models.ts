export interface AssignmentTabLink {
  label: string;
  route: string;
  icon: string;
  helper: string;
}

export interface AssignmentKpi {
  label: string;
  value: string;
  tone: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
}

export interface AssignmentQueueItem {
  title: string;
  helper: string;
  actionLabel: string;
  route: string;
}

export interface AssignmentApp {
  id: string;
  name: string;
  code: string;
}

export interface AssignmentPartner {
  id: string;
  appId: string;
  name: string;
  email: string;
  region: string;
}

export interface AssignmentAgent extends AssignmentPartner {
  channelLoad: number;
}

export interface AssignmentRetailer extends AssignmentPartner {
  city: string;
  approvalStatus: 'approved' | 'pending';
  agentId: string | null;
}

export interface AssignmentDistributor extends AssignmentPartner {
  channelCode: string;
}

export type DeviceStatus =
  | 'unassigned'
  | 'agent-stock'
  | 'activated'
  | 'distributor';

export interface AssignmentDevice {
  id: string;
  appId: string;
  imei: string;
  model: string;
  simNumber: string;
  telco: string;
  country: string;
  assignedAgentId: string | null;
  retailerId: string | null;
  distributorId: string | null;
  status: DeviceStatus;
  updatedAt: string;
}

export type LicenceStatus =
  | 'unassigned'
  | 'assigned'
  | 'expiring'
  | 'expired'
  | 'retired';

export interface AssignmentLicence {
  id: string;
  appId: string;
  licenceNumber: string;
  licenceType: 'Standard' | 'Premium' | 'Fleet';
  renewalType: 'Monthly' | 'Quarterly' | 'Annual';
  assignedDeviceId: string | null;
  expiryDate: string;
  retired: boolean;
  status: LicenceStatus;
  history: string[];
}

export interface AssignmentActivity {
  id: string;
  appId: string;
  title: string;
  helper: string;
  timestamp: string;
}

export interface AssignmentSummary {
  agentStockDevices: number;
  activatedDevices: number;
  distributorDevices: number;
  unassignedLicences: number;
  expiringLicences: number;
}

export interface AssignmentActionResult {
  success: boolean;
  message: string;
}
