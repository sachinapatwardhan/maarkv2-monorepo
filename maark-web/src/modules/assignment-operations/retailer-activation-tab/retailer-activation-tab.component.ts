import { Component } from '@angular/core';
import { AssignmentDevice, AssignmentRetailer } from '../shared/assignment-workspace.models';
import { AssignmentWorkspaceStore } from '../shared/assignment-workspace.store';

@Component({
  selector: 'app-retailer-activation-tab',
  templateUrl: './retailer-activation-tab.component.html',
  styleUrls: ['./retailer-activation-tab.component.scss'],
})
export class RetailerActivationTabComponent {
  selectedAgentId: string | null = null;
  selectedRetailerId: string | null = null;
  search = '';
  selectedDeviceIds: string[] = [];
  notice = '';
  noticeTone: 'success' | 'error' = 'success';

  constructor(public readonly store: AssignmentWorkspaceStore) {
    this.selectedAgentId = this.store.getAgents()[0]?.id ?? null;
  }

  get agents() {
    return this.store.getAgents();
  }

  get retailers(): AssignmentRetailer[] {
    return this.store
      .getRetailers()
      .filter((retailer) => retailer.agentId === this.selectedAgentId && retailer.approvalStatus === 'approved');
  }

  get readyDevices(): AssignmentDevice[] {
    const query = this.search.trim().toLowerCase();

    return this.store
      .getDevices()
      .filter((device) => device.assignedAgentId === this.selectedAgentId && device.status === 'agent-stock')
      .filter((device) => {
        if (!query) {
          return true;
        }
        return [device.id, device.imei, device.model].join(' ').toLowerCase().includes(query);
      });
  }

  get activeMappings(): AssignmentDevice[] {
    return this.store
      .getDevices()
      .filter((device) => device.assignedAgentId === this.selectedAgentId && device.retailerId);
  }

  toggleDevice(deviceId: string, checked: boolean): void {
    this.selectedDeviceIds = checked
      ? [...this.selectedDeviceIds, deviceId]
      : this.selectedDeviceIds.filter((id) => id !== deviceId);
  }

  activateSelected(): void {
    const result = this.store.activateRetailerDevices(this.selectedRetailerId, this.selectedDeviceIds);
    this.setNotice(result.success, result.message);
    if (result.success) {
      this.selectedDeviceIds = [];
    }
  }

  changeRetailer(deviceId: string, retailerId: string): void {
    const result = this.store.changeRetailer(deviceId, retailerId);
    this.setNotice(result.success, result.message);
  }

  isSelected(deviceId: string): boolean {
    return this.selectedDeviceIds.includes(deviceId);
  }

  private setNotice(success: boolean, message: string): void {
    this.notice = message;
    this.noticeTone = success ? 'success' : 'error';
  }
}
