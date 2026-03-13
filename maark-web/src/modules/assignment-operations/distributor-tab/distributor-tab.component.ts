import { Component } from '@angular/core';
import { AssignmentDevice } from '../shared/assignment-workspace.models';
import { AssignmentWorkspaceStore } from '../shared/assignment-workspace.store';

@Component({
  selector: 'app-distributor-tab',
  templateUrl: './distributor-tab.component.html',
  styleUrls: ['./distributor-tab.component.scss'],
})
export class DistributorTabComponent {
  selectedDistributorId: string | null = null;
  search = '';
  selectedDeviceIds: string[] = [];
  notice = '';
  noticeTone: 'success' | 'error' = 'success';

  constructor(public readonly store: AssignmentWorkspaceStore) {
    this.selectedDistributorId = this.store.getDistributors()[0]?.id ?? null;
  }

  get distributors() {
    return this.store.getDistributors();
  }

  get inventory(): AssignmentDevice[] {
    const query = this.search.trim().toLowerCase();

    return this.store
      .getDevices()
      .filter((device) => !device.assignedAgentId && !device.retailerId)
      .filter((device) => {
        if (!query) {
          return true;
        }
        return [device.id, device.imei, device.model].join(' ').toLowerCase().includes(query);
      });
  }

  get distributorAssignments(): AssignmentDevice[] {
    return this.store
      .getDevices()
      .filter((device) => device.distributorId === this.selectedDistributorId);
  }

  toggleDevice(deviceId: string, checked: boolean): void {
    this.selectedDeviceIds = checked
      ? [...this.selectedDeviceIds, deviceId]
      : this.selectedDeviceIds.filter((id) => id !== deviceId);
  }

  assignSelected(): void {
    const result = this.store.assignDevicesToDistributor(this.selectedDistributorId, this.selectedDeviceIds);
    this.setNotice(result.success, result.message);
    if (result.success) {
      this.selectedDeviceIds = [];
    }
  }

  release(deviceId: string): void {
    const result = this.store.releaseDistributorDevice(deviceId);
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
