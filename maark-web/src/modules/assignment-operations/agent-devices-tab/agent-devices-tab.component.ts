import { Component } from '@angular/core';
import { AssignmentDevice } from '../shared/assignment-workspace.models';
import { AssignmentWorkspaceStore } from '../shared/assignment-workspace.store';

@Component({
  selector: 'app-agent-devices-tab',
  templateUrl: './agent-devices-tab.component.html',
  styleUrls: ['./agent-devices-tab.component.scss'],
})
export class AgentDevicesTabComponent {
  selectedAgentId: string | null = null;
  search = '';
  statusFilter: 'all' | 'assigned-first' | 'unassigned-only' = 'assigned-first';
  selectedDeviceIds: string[] = [];
  notice = '';
  noticeTone: 'success' | 'error' = 'success';

  constructor(public readonly store: AssignmentWorkspaceStore) {
    this.selectedAgentId = this.store.getAgents()[0]?.id ?? null;
  }

  get agents() {
    return this.store.getAgents();
  }

  get selectedAgent() {
    return this.store.getAgentById(this.selectedAgentId);
  }

  get devices(): AssignmentDevice[] {
    const query = this.search.trim().toLowerCase();

    return this.store
      .getDevices()
      .filter((device) => !device.retailerId && !device.distributorId)
      .filter((device) => {
        if (this.statusFilter === 'unassigned-only') {
          return !device.assignedAgentId;
        }
        return true;
      })
      .filter((device) => {
        if (!query) {
          return true;
        }
        return [device.id, device.imei, device.model, device.simNumber]
          .join(' ')
          .toLowerCase()
          .includes(query);
      })
      .sort((left, right) => {
        if (this.statusFilter !== 'assigned-first') {
          return left.id.localeCompare(right.id);
        }

        const leftRank = left.assignedAgentId === this.selectedAgentId ? 0 : left.assignedAgentId ? 1 : 2;
        const rightRank = right.assignedAgentId === this.selectedAgentId ? 0 : right.assignedAgentId ? 1 : 2;
        return leftRank - rightRank || left.id.localeCompare(right.id);
      });
  }

  toggleDevice(deviceId: string, checked: boolean): void {
    this.selectedDeviceIds = checked
      ? [...this.selectedDeviceIds, deviceId]
      : this.selectedDeviceIds.filter((id) => id !== deviceId);
  }

  assignSelected(): void {
    const result = this.store.assignDevicesToAgent(this.selectedAgentId, this.selectedDeviceIds);
    this.setNotice(result.success, result.message);
    if (result.success) {
      this.selectedDeviceIds = [];
    }
  }

  unassign(deviceId: string): void {
    const result = this.store.unassignDeviceFromAgent(deviceId);
    this.setNotice(result.success, result.message);
    this.selectedDeviceIds = this.selectedDeviceIds.filter((id) => id !== deviceId);
  }

  isSelected(deviceId: string): boolean {
    return this.selectedDeviceIds.includes(deviceId);
  }

  private setNotice(success: boolean, message: string): void {
    this.notice = message;
    this.noticeTone = success ? 'success' : 'error';
  }
}
