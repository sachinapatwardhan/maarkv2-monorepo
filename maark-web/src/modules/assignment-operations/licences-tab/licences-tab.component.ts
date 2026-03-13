import { Component } from '@angular/core';
import { AssignmentLicence } from '../shared/assignment-workspace.models';
import { AssignmentWorkspaceStore } from '../shared/assignment-workspace.store';

@Component({
  selector: 'app-licences-tab',
  templateUrl: './licences-tab.component.html',
  styleUrls: ['./licences-tab.component.scss'],
})
export class LicencesTabComponent {
  search = '';
  statusFilter: 'all' | 'unassigned' | 'assigned' | 'expiring' | 'expired' | 'retired' = 'all';
  selectedLicenceId: string | null = null;
  selectedDeviceId: string | null = null;
  transferDeviceId: string | null = null;
  generateAppId = 'tracking';
  generateCount = 3;
  notice = '';
  noticeTone: 'success' | 'error' = 'success';

  constructor(public readonly store: AssignmentWorkspaceStore) {
    this.generateAppId = this.store.selectedAppId === 'all' ? 'tracking' : this.store.selectedAppId;
  }

  get licences(): AssignmentLicence[] {
    const query = this.search.trim().toLowerCase();

    return this.store
      .getLicences()
      .filter((licence) => this.statusFilter === 'all' || licence.status === this.statusFilter)
      .filter((licence) => {
        if (!query) {
          return true;
        }
        return [
          licence.licenceNumber,
          licence.assignedDeviceId ?? '',
          licence.licenceType,
          licence.renewalType,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query);
      });
  }

  get deviceOptions() {
    return this.store
      .getDevices()
      .filter((device) => !device.distributorId);
  }

  get unassignedLicences() {
    return this.licences.filter((licence) => licence.status === 'unassigned');
  }

  assignSelected(): void {
    const result = this.store.assignLicenceToDevice(this.selectedLicenceId, this.selectedDeviceId);
    this.setNotice(result.success, result.message);
  }

  renew(licenceId: string): void {
    const result = this.store.renewLicence(licenceId);
    this.setNotice(result.success, result.message);
  }

  transfer(licenceId: string): void {
    if (!this.transferDeviceId) {
      this.setNotice(false, 'Select a replacement device before transfer.');
      return;
    }

    const result = this.store.transferLicence(licenceId, this.transferDeviceId);
    this.setNotice(result.success, result.message);
  }

  retire(licenceId: string): void {
    const result = this.store.retireLicence(licenceId);
    this.setNotice(result.success, result.message);
  }

  generate(): void {
    const result = this.store.generateLicences(this.generateAppId, this.generateCount);
    this.setNotice(result.success, result.message);
  }

  private setNotice(success: boolean, message: string): void {
    this.notice = message;
    this.noticeTone = success ? 'success' : 'error';
  }
}
