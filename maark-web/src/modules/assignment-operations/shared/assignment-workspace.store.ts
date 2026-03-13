import { Injectable } from '@angular/core';
import {
  AssignmentActionResult,
  AssignmentActivity,
  AssignmentAgent,
  AssignmentApp,
  AssignmentDevice,
  AssignmentDistributor,
  AssignmentLicence,
  AssignmentRetailer,
  AssignmentSummary,
  LicenceStatus,
} from './assignment-workspace.models';

@Injectable({ providedIn: 'root' })
export class AssignmentWorkspaceStore {
  private readonly today = new Date('2026-03-11T00:00:00');

  readonly apps: AssignmentApp[] = [
    { id: 'tracking', name: 'Tracking', code: 'TRK' },
    { id: 'cargo', name: 'Cargo', code: 'CRG' },
    { id: 'pet', name: 'Pet', code: 'PET' },
  ];

  selectedAppId = 'all';
  globalSearch = '';

  private readonly agents: AssignmentAgent[] = [
    {
      id: 'agent-1',
      appId: 'tracking',
      name: 'Akhil Menon',
      email: 'akhil.menon@maark.local',
      region: 'South',
      channelLoad: 18,
    },
    {
      id: 'agent-2',
      appId: 'tracking',
      name: 'Nazia Rahman',
      email: 'nazia.rahman@maark.local',
      region: 'West',
      channelLoad: 12,
    },
    {
      id: 'agent-3',
      appId: 'cargo',
      name: 'Sanjay Pradhan',
      email: 'sanjay.pradhan@maark.local',
      region: 'North',
      channelLoad: 14,
    },
    {
      id: 'agent-4',
      appId: 'pet',
      name: 'Mira Dsouza',
      email: 'mira.dsouza@maark.local',
      region: 'East',
      channelLoad: 9,
    },
  ];

  private readonly retailers: AssignmentRetailer[] = [
    {
      id: 'ret-1',
      appId: 'tracking',
      name: 'Navkar Mobility',
      email: 'ops@navkarmobility.local',
      region: 'South',
      city: 'Bengaluru',
      approvalStatus: 'approved',
      agentId: 'agent-1',
    },
    {
      id: 'ret-2',
      appId: 'tracking',
      name: 'Orbit Telematics',
      email: 'support@orbittelematics.local',
      region: 'West',
      city: 'Mumbai',
      approvalStatus: 'approved',
      agentId: null,
    },
    {
      id: 'ret-3',
      appId: 'tracking',
      name: 'FleetServe Hub',
      email: 'hello@fleetserve.local',
      region: 'West',
      city: 'Pune',
      approvalStatus: 'pending',
      agentId: null,
    },
    {
      id: 'ret-4',
      appId: 'cargo',
      name: 'Cargo Connect',
      email: 'sales@cargoconnect.local',
      region: 'North',
      city: 'Delhi',
      approvalStatus: 'approved',
      agentId: 'agent-3',
    },
    {
      id: 'ret-5',
      appId: 'pet',
      name: 'Pet Circle Retail',
      email: 'care@petcircle.local',
      region: 'East',
      city: 'Kolkata',
      approvalStatus: 'approved',
      agentId: 'agent-4',
    },
    {
      id: 'ret-6',
      appId: 'cargo',
      name: 'Highway Retail',
      email: 'ops@highwayretail.local',
      region: 'North',
      city: 'Jaipur',
      approvalStatus: 'approved',
      agentId: null,
    },
  ];

  private readonly distributors: AssignmentDistributor[] = [
    {
      id: 'dist-1',
      appId: 'tracking',
      name: 'Axis Distribution',
      email: 'channel@axisdist.local',
      region: 'South',
      channelCode: 'AX-TRK',
    },
    {
      id: 'dist-2',
      appId: 'cargo',
      name: 'Cargo Wholesale',
      email: 'ops@cargowholesale.local',
      region: 'North',
      channelCode: 'CW-CRG',
    },
    {
      id: 'dist-3',
      appId: 'pet',
      name: 'Companion Supply',
      email: 'hello@companionsupply.local',
      region: 'East',
      channelCode: 'CS-PET',
    },
  ];

  private readonly devices: AssignmentDevice[] = [
    this.makeDevice('dev-1001', 'tracking', '863450001001001', 'M-Track X1', 'SIM-9011', 'Airtel', 'India', 'agent-1', null, null, 'agent-stock'),
    this.makeDevice('dev-1002', 'tracking', '863450001001002', 'M-Track X1', 'SIM-9012', 'Airtel', 'India', 'agent-1', 'ret-1', null, 'activated'),
    this.makeDevice('dev-1003', 'tracking', '863450001001003', 'M-Track Mini', 'SIM-9013', 'Jio', 'India', null, null, null, 'unassigned'),
    this.makeDevice('dev-1004', 'tracking', '863450001001004', 'M-Track Mini', 'SIM-9014', 'Vi', 'India', 'agent-2', null, null, 'agent-stock'),
    this.makeDevice('dev-1005', 'tracking', '863450001001005', 'M-Track X2', 'SIM-9015', 'Airtel', 'India', null, null, 'dist-1', 'distributor'),
    this.makeDevice('dev-2001', 'cargo', '863450002001001', 'Cargo Pro', 'SIM-8011', 'Jio', 'India', 'agent-3', 'ret-4', null, 'activated'),
    this.makeDevice('dev-2002', 'cargo', '863450002001002', 'Cargo Pro', 'SIM-8012', 'Jio', 'India', 'agent-3', null, null, 'agent-stock'),
    this.makeDevice('dev-2003', 'cargo', '863450002001003', 'Cargo Lite', 'SIM-8013', 'Airtel', 'India', null, null, 'dist-2', 'distributor'),
    this.makeDevice('dev-2004', 'cargo', '863450002001004', 'Cargo Lite', 'SIM-8014', 'Vi', 'India', null, null, null, 'unassigned'),
    this.makeDevice('dev-3001', 'pet', '863450003001001', 'PetTag One', 'SIM-7011', 'Airtel', 'India', 'agent-4', 'ret-5', null, 'activated'),
    this.makeDevice('dev-3002', 'pet', '863450003001002', 'PetTag One', 'SIM-7012', 'Airtel', 'India', 'agent-4', null, null, 'agent-stock'),
    this.makeDevice('dev-3003', 'pet', '863450003001003', 'PetTag Mini', 'SIM-7013', 'Jio', 'India', null, null, 'dist-3', 'distributor'),
  ];

  private readonly licences: AssignmentLicence[] = [
    this.makeLicence('lic-1', 'tracking', 'TRK-24001', 'Standard', 'Annual', 'dev-1002', '2026-12-31'),
    this.makeLicence('lic-2', 'tracking', 'TRK-24002', 'Fleet', 'Quarterly', 'dev-1001', '2026-03-28'),
    this.makeLicence('lic-3', 'tracking', 'TRK-24003', 'Premium', 'Annual', null, '2027-03-01'),
    this.makeLicence('lic-4', 'cargo', 'CRG-24001', 'Fleet', 'Annual', 'dev-2001', '2026-08-12'),
    this.makeLicence('lic-5', 'cargo', 'CRG-24002', 'Standard', 'Monthly', null, '2026-04-10'),
    this.makeLicence('lic-6', 'cargo', 'CRG-24003', 'Standard', 'Monthly', 'dev-2002', '2026-03-06'),
    this.makeLicence('lic-7', 'pet', 'PET-24001', 'Premium', 'Annual', 'dev-3001', '2026-11-19'),
    this.makeLicence('lic-8', 'pet', 'PET-24002', 'Standard', 'Quarterly', null, '2026-06-30'),
    this.makeLicence('lic-9', 'tracking', 'TRK-24004', 'Standard', 'Annual', null, '2027-01-15'),
  ];

  private readonly activities: AssignmentActivity[] = [
    this.makeActivity('tracking', 'Retailer activation completed', 'Device dev-1002 is active for Navkar Mobility.'),
    this.makeActivity('cargo', 'Distributor channel stocked', 'Cargo Wholesale received fresh inventory for Q2.'),
    this.makeActivity('tracking', 'Licence stock generated', 'Three new tracking licences were generated for renewal season.'),
    this.makeActivity('pet', 'Agent stock reconciled', 'PetTag stock aligned for Mira Dsouza.'),
  ];

  getSummary(): AssignmentSummary {
    const devices = this.getDevices();
    const licences = this.getLicences();

    return {
      agentStockDevices: devices.filter((device) => device.status === 'agent-stock').length,
      activatedDevices: devices.filter((device) => device.status === 'activated').length,
      distributorDevices: devices.filter((device) => device.status === 'distributor').length,
      unassignedLicences: licences.filter((licence) => licence.status === 'unassigned').length,
      expiringLicences: licences.filter((licence) => licence.status === 'expiring').length,
    };
  }

  getActivities(): AssignmentActivity[] {
    return this.activities
      .filter((activity) => this.inScope(activity.appId))
      .slice()
      .sort((left, right) => right.timestamp.localeCompare(left.timestamp));
  }

  getAgents(): AssignmentAgent[] {
    return this.agents.filter((agent) =>
      this.inScope(agent.appId) &&
      this.matchesGlobal([agent.name, agent.email, agent.region]),
    );
  }

  getRetailers(): AssignmentRetailer[] {
    return this.retailers.filter((retailer) =>
      this.inScope(retailer.appId) &&
      this.matchesGlobal([retailer.name, retailer.email, retailer.city, retailer.region]),
    );
  }

  getDistributors(): AssignmentDistributor[] {
    return this.distributors.filter((distributor) =>
      this.inScope(distributor.appId) &&
      this.matchesGlobal([distributor.name, distributor.email, distributor.region, distributor.channelCode]),
    );
  }

  getDevices(): AssignmentDevice[] {
    return this.devices
      .filter((device) =>
        this.inScope(device.appId) &&
        this.matchesGlobal([device.id, device.imei, device.model, device.simNumber, device.telco]),
      )
      .slice()
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  getLicences(): AssignmentLicence[] {
    return this.licences
      .map((licence) => ({ ...licence, status: this.computeLicenceStatus(licence) }))
      .filter((licence) =>
        this.inScope(licence.appId) &&
        this.matchesGlobal([licence.licenceNumber, licence.assignedDeviceId ?? '', licence.licenceType, licence.renewalType]),
      )
      .sort((left, right) => left.expiryDate.localeCompare(right.expiryDate));
  }

  getAgentById(agentId: string | null): AssignmentAgent | undefined {
    return this.agents.find((agent) => agent.id === agentId);
  }

  getRetailerById(retailerId: string | null): AssignmentRetailer | undefined {
    return this.retailers.find((retailer) => retailer.id === retailerId);
  }

  getDistributorById(distributorId: string | null): AssignmentDistributor | undefined {
    return this.distributors.find((distributor) => distributor.id === distributorId);
  }

  getDeviceById(deviceId: string | null): AssignmentDevice | undefined {
    return this.devices.find((device) => device.id === deviceId);
  }

  getLicenceById(licenceId: string | null): AssignmentLicence | undefined {
    return this.licences.find((licence) => licence.id === licenceId);
  }

  assignDevicesToAgent(agentId: string | null, deviceIds: string[]): AssignmentActionResult {
    if (!agentId) {
      return this.fail('Select an agent before assigning devices.');
    }

    const agent = this.getAgentById(agentId);
    if (!agent) {
      return this.fail('The selected agent is no longer available.');
    }

    const devices = this.devices.filter((device) => deviceIds.includes(device.id));
    if (!devices.length) {
      return this.fail('Select at least one device.');
    }

    const invalid = devices.find((device) => device.retailerId || device.distributorId);
    if (invalid) {
      return this.fail(`${invalid.id} is already committed to the next channel stage.`);
    }

    devices.forEach((device) => {
      device.assignedAgentId = agentId;
      device.status = 'agent-stock';
      device.updatedAt = this.now();
    });

    this.pushActivity(agent.appId, 'Agent stock updated', `${devices.length} device(s) now belong to ${agent.name}.`);
    return this.ok(`${devices.length} device(s) assigned to ${agent.name}.`);
  }

  unassignDeviceFromAgent(deviceId: string): AssignmentActionResult {
    const device = this.getDeviceById(deviceId);
    if (!device) {
      return this.fail('Device not found.');
    }
    if (device.retailerId) {
      return this.fail('Activated devices cannot be pulled back from the agent queue here.');
    }

    device.assignedAgentId = null;
    device.status = 'unassigned';
    device.updatedAt = this.now();
    this.pushActivity(device.appId, 'Agent assignment removed', `${device.id} returned to stock.`);
    return this.ok(`${device.id} returned to unassigned stock.`);
  }

  linkRetailersToAgent(agentId: string | null, retailerIds: string[]): AssignmentActionResult {
    if (!agentId) {
      return this.fail('Select an agent before linking retailers.');
    }

    const agent = this.getAgentById(agentId);
    if (!agent) {
      return this.fail('The selected agent is no longer available.');
    }

    const retailers = this.retailers.filter((retailer) => retailerIds.includes(retailer.id));
    if (!retailers.length) {
      return this.fail('Select at least one retailer.');
    }

    const pending = retailers.find((retailer) => retailer.approvalStatus !== 'approved');
    if (pending) {
      return this.fail(`${pending.name} is still pending approval.`);
    }

    retailers.forEach((retailer) => {
      retailer.agentId = agentId;
    });

    this.pushActivity(agent.appId, 'Agent network updated', `${retailers.length} retailer(s) linked to ${agent.name}.`);
    return this.ok(`${retailers.length} retailer(s) linked to ${agent.name}.`);
  }

  detachRetailer(retailerId: string): AssignmentActionResult {
    const retailer = this.getRetailerById(retailerId);
    if (!retailer) {
      return this.fail('Retailer not found.');
    }

    const activeDevice = this.devices.find((device) => device.retailerId === retailerId);
    if (activeDevice) {
      return this.fail('Move or clear retailer activations before removing this relationship.');
    }

    retailer.agentId = null;
    this.pushActivity(retailer.appId, 'Retailer released', `${retailer.name} is back in the unassigned retailer pool.`);
    return this.ok(`${retailer.name} removed from the agent network.`);
  }

  activateRetailerDevices(retailerId: string | null, deviceIds: string[]): AssignmentActionResult {
    if (!retailerId) {
      return this.fail('Choose a retailer before activation.');
    }

    const retailer = this.getRetailerById(retailerId);
    if (!retailer || !retailer.agentId) {
      return this.fail('The retailer must be linked to an agent before activation.');
    }

    const devices = this.devices.filter((device) => deviceIds.includes(device.id));
    if (!devices.length) {
      return this.fail('Select at least one device.');
    }

    const invalid = devices.find((device) => device.assignedAgentId !== retailer.agentId || device.status !== 'agent-stock');
    if (invalid) {
      return this.fail(`${invalid.id} is not available in the selected agent stock.`);
    }

    devices.forEach((device) => {
      device.retailerId = retailerId;
      device.status = 'activated';
      device.updatedAt = this.now();
    });

    this.pushActivity(retailer.appId, 'Retailer activation completed', `${devices.length} device(s) activated for ${retailer.name}.`);
    return this.ok(`${devices.length} device(s) activated for ${retailer.name}.`);
  }

  changeRetailer(deviceId: string, retailerId: string): AssignmentActionResult {
    const device = this.getDeviceById(deviceId);
    const retailer = this.getRetailerById(retailerId);
    if (!device || !retailer || !retailer.agentId) {
      return this.fail('Device or retailer could not be resolved.');
    }
    if (device.assignedAgentId !== retailer.agentId) {
      return this.fail('Retailer must belong to the same agent that holds this device.');
    }

    device.retailerId = retailerId;
    device.status = 'activated';
    device.updatedAt = this.now();
    this.pushActivity(device.appId, 'Retailer mapping changed', `${device.id} moved to retailer ${retailer.name}.`);
    return this.ok(`${device.id} now maps to ${retailer.name}.`);
  }

  assignDevicesToDistributor(distributorId: string | null, deviceIds: string[]): AssignmentActionResult {
    if (!distributorId) {
      return this.fail('Select a distributor before assigning devices.');
    }

    const distributor = this.getDistributorById(distributorId);
    if (!distributor) {
      return this.fail('The selected distributor is no longer available.');
    }

    const devices = this.devices.filter((device) => deviceIds.includes(device.id));
    if (!devices.length) {
      return this.fail('Select at least one device.');
    }

    const invalid = devices.find((device) => device.assignedAgentId || device.retailerId);
    if (invalid) {
      return this.fail(`${invalid.id} is already committed to the agent or retailer flow.`);
    }

    devices.forEach((device) => {
      device.distributorId = distributorId;
      device.status = 'distributor';
      device.updatedAt = this.now();
    });

    this.pushActivity(distributor.appId, 'Distributor allocation updated', `${devices.length} device(s) allocated to ${distributor.name}.`);
    return this.ok(`${devices.length} device(s) assigned to ${distributor.name}.`);
  }

  releaseDistributorDevice(deviceId: string): AssignmentActionResult {
    const device = this.getDeviceById(deviceId);
    if (!device) {
      return this.fail('Device not found.');
    }

    device.distributorId = null;
    device.status = 'unassigned';
    device.updatedAt = this.now();
    this.pushActivity(device.appId, 'Distributor allocation removed', `${device.id} returned to free stock.`);
    return this.ok(`${device.id} returned to free stock.`);
  }

  assignLicenceToDevice(licenceId: string | null, deviceId: string | null): AssignmentActionResult {
    const licence = this.getLicenceById(licenceId);
    const device = this.getDeviceById(deviceId);

    if (!licence || !device) {
      return this.fail('Select both a licence and a device.');
    }
    if (licence.retired) {
      return this.fail('Retired licences cannot be assigned.');
    }
    if (licence.appId !== device.appId) {
      return this.fail('Licence and device must belong to the same app.');
    }
    if (licence.assignedDeviceId) {
      return this.fail('This licence is already assigned.');
    }

    const existing = this.licences.find((item) =>
      item.assignedDeviceId === deviceId && ['assigned', 'expiring', 'expired'].includes(this.computeLicenceStatus(item)),
    );
    if (existing) {
      return this.fail(`${device.id} already has an active or historical live licence record.`);
    }

    licence.assignedDeviceId = deviceId;
    licence.status = this.computeLicenceStatus(licence);
    licence.history.unshift(`Assigned to ${device.id} on ${this.todayString()}`);
    this.pushActivity(device.appId, 'Licence assigned', `${licence.licenceNumber} assigned to ${device.id}.`);
    return this.ok(`${licence.licenceNumber} assigned to ${device.id}.`);
  }

  renewLicence(licenceId: string): AssignmentActionResult {
    const licence = this.getLicenceById(licenceId);
    if (!licence) {
      return this.fail('Licence not found.');
    }
    if (!licence.assignedDeviceId) {
      return this.fail('Only assigned licences can be renewed.');
    }

    const expiry = new Date(licence.expiryDate);
    const baseDate = expiry > this.today ? expiry : this.today;
    const nextExpiry = new Date(baseDate);

    switch (licence.renewalType) {
      case 'Monthly':
        nextExpiry.setMonth(nextExpiry.getMonth() + 1);
        break;
      case 'Quarterly':
        nextExpiry.setMonth(nextExpiry.getMonth() + 3);
        break;
      default:
        nextExpiry.setFullYear(nextExpiry.getFullYear() + 1);
        break;
    }

    licence.expiryDate = this.toDateString(nextExpiry);
    licence.status = this.computeLicenceStatus(licence);
    licence.history.unshift(`Renewed on ${this.todayString()} until ${licence.expiryDate}`);
    this.pushActivity(licence.appId, 'Licence renewed', `${licence.licenceNumber} renewed until ${licence.expiryDate}.`);
    return this.ok(`${licence.licenceNumber} renewed until ${licence.expiryDate}.`);
  }

  transferLicence(licenceId: string, nextDeviceId: string): AssignmentActionResult {
    const licence = this.getLicenceById(licenceId);
    const device = this.getDeviceById(nextDeviceId);
    if (!licence || !device) {
      return this.fail('Select a valid licence and replacement device.');
    }
    if (!licence.assignedDeviceId) {
      return this.fail('Only assigned licences can be transferred.');
    }
    if (licence.appId !== device.appId) {
      return this.fail('Replacement device must belong to the same app.');
    }

    const existing = this.licences.find((item) =>
      item.id !== licence.id &&
      item.assignedDeviceId === nextDeviceId &&
      ['assigned', 'expiring', 'expired'].includes(this.computeLicenceStatus(item)),
    );
    if (existing) {
      return this.fail(`${device.id} already has another licence record.`);
    }

    const previousDeviceId = licence.assignedDeviceId;
    licence.assignedDeviceId = nextDeviceId;
    licence.status = this.computeLicenceStatus(licence);
    licence.history.unshift(`Transferred from ${previousDeviceId} to ${nextDeviceId} on ${this.todayString()}`);
    this.pushActivity(device.appId, 'Licence transferred', `${licence.licenceNumber} moved from ${previousDeviceId} to ${nextDeviceId}.`);
    return this.ok(`${licence.licenceNumber} moved to ${nextDeviceId}.`);
  }

  generateLicences(appId: string, count: number): AssignmentActionResult {
    const app = this.apps.find((item) => item.id === appId);
    if (!app || count < 1) {
      return this.fail('Choose a valid app and quantity.');
    }

    for (let index = 0; index < count; index += 1) {
      const nextNumber = `${app.code}-${24000 + this.licences.length + 1}`;
      this.licences.push(this.makeLicence(
        `lic-${this.licences.length + 1}`,
        app.id,
        nextNumber,
        'Standard',
        'Annual',
        null,
        '2027-03-11',
      ));
    }

    this.pushActivity(app.id, 'Licence stock generated', `${count} new unassigned licences generated for ${app.name}.`);
    return this.ok(`${count} licence(s) generated for ${app.name}.`);
  }

  retireLicence(licenceId: string): AssignmentActionResult {
    const licence = this.getLicenceById(licenceId);
    if (!licence) {
      return this.fail('Licence not found.');
    }

    licence.retired = true;
    licence.assignedDeviceId = null;
    licence.status = 'retired';
    licence.history.unshift(`Retired on ${this.todayString()}`);
    this.pushActivity(licence.appId, 'Licence retired', `${licence.licenceNumber} moved out of active inventory.`);
    return this.ok(`${licence.licenceNumber} retired from active inventory.`);
  }

  private makeDevice(
    id: string,
    appId: string,
    imei: string,
    model: string,
    simNumber: string,
    telco: string,
    country: string,
    assignedAgentId: string | null,
    retailerId: string | null,
    distributorId: string | null,
    status: AssignmentDevice['status'],
  ): AssignmentDevice {
    return {
      id,
      appId,
      imei,
      model,
      simNumber,
      telco,
      country,
      assignedAgentId,
      retailerId,
      distributorId,
      status,
      updatedAt: this.now(),
    };
  }

  private makeLicence(
    id: string,
    appId: string,
    licenceNumber: string,
    licenceType: AssignmentLicence['licenceType'],
    renewalType: AssignmentLicence['renewalType'],
    assignedDeviceId: string | null,
    expiryDate: string,
  ): AssignmentLicence {
    const licence: AssignmentLicence = {
      id,
      appId,
      licenceNumber,
      licenceType,
      renewalType,
      assignedDeviceId,
      expiryDate,
      retired: false,
      status: 'unassigned',
      history: [],
    };
    licence.status = this.computeLicenceStatus(licence);
    return licence;
  }

  private makeActivity(appId: string, title: string, helper: string): AssignmentActivity {
    return {
      id: `act-${this.activities?.length ?? 0}-${Math.random().toString(36).slice(2, 8)}`,
      appId,
      title,
      helper,
      timestamp: this.now(),
    };
  }

  private pushActivity(appId: string, title: string, helper: string): void {
    this.activities.unshift({
      id: `act-${this.activities.length + 1}`,
      appId,
      title,
      helper,
      timestamp: this.now(),
    });
  }

  private computeLicenceStatus(licence: AssignmentLicence): LicenceStatus {
    if (licence.retired) {
      return 'retired';
    }
    if (!licence.assignedDeviceId) {
      return 'unassigned';
    }

    const days = this.daysUntil(licence.expiryDate);
    if (days < 0) {
      return 'expired';
    }
    if (days <= 30) {
      return 'expiring';
    }
    return 'assigned';
  }

  private inScope(appId: string): boolean {
    return this.selectedAppId === 'all' || this.selectedAppId === appId;
  }

  private matchesGlobal(values: string[]): boolean {
    const query = this.globalSearch.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return values.some((value) => value.toLowerCase().includes(query));
  }

  private daysUntil(value: string): number {
    const date = new Date(value);
    return Math.ceil((date.getTime() - this.today.getTime()) / (1000 * 60 * 60 * 24));
  }

  private toDateString(value: Date): string {
    return value.toISOString().slice(0, 10);
  }

  private now(): string {
    return new Date().toISOString();
  }

  private todayString(): string {
    return this.today.toISOString().slice(0, 10);
  }

  private ok(message: string): AssignmentActionResult {
    return { success: true, message };
  }

  private fail(message: string): AssignmentActionResult {
    return { success: false, message };
  }
}
