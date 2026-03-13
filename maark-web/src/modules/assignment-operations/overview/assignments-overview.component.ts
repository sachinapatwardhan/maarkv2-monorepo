import { Component } from '@angular/core';
import { AssignmentQueueItem } from '../shared/assignment-workspace.models';
import { AssignmentWorkspaceStore } from '../shared/assignment-workspace.store';

@Component({
  selector: 'app-assignments-overview',
  templateUrl: './assignments-overview.component.html',
  styleUrls: ['./assignments-overview.component.scss'],
})
export class AssignmentsOverviewComponent {
  constructor(public readonly store: AssignmentWorkspaceStore) {}

  get queues(): AssignmentQueueItem[] {
    const summary = this.store.getSummary();

    return [
      {
        title: `${summary.agentStockDevices} devices are waiting for retailer activation`,
        helper: 'Agent stock has been issued but is not yet committed to an approved retailer.',
        actionLabel: 'Open Retailer Activation',
        route: '../retailer-activation',
      },
      {
        title: `${this.store.getRetailers().filter((retailer) => retailer.approvalStatus === 'approved' && !retailer.agentId).length} approved retailers are missing agent links`,
        helper: 'Retailers must be linked to a sales agent before device activation can happen.',
        actionLabel: 'Open Agent Network',
        route: '../agent-network',
      },
      {
        title: `${summary.expiringLicences} licences need renewal attention`,
        helper: 'Use the licence tab to renew expiring entitlement before service impact.',
        actionLabel: 'Open Licences',
        route: '../licences',
      },
    ];
  }
}
