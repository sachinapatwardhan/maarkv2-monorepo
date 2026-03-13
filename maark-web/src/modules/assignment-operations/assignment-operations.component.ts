import { Component, OnInit } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { BaseEntityListComponent } from 'maark-web/src/shared/base-components/base-entity-list.component';
import { AccountsService } from 'maark-web/src/services/account.service';
import {
  AssignmentKpi,
  AssignmentTabLink,
} from './shared/assignment-workspace.models';
import { AssignmentWorkspaceStore } from './shared/assignment-workspace.store';

@Component({
  selector: 'app-assignment-operations',
  templateUrl: './assignment-operations.component.html',
  styleUrls: ['./assignment-operations.component.scss'],
})
export class AssignmentOperationsComponent
  extends BaseEntityListComponent<never>
  implements OnInit
{
  readonly tabLinks: AssignmentTabLink[] = [
    {
      label: 'Overview',
      route: 'overview',
      icon: 'dashboard',
      helper: 'Health, queues, and shortcuts',
    },
    {
      label: 'Devices',
      route: 'agent-devices',
      icon: 'memory',
      helper: 'Assign stock to sales agents',
    },
    {
      label: 'Agent Network',
      route: 'agent-network',
      icon: 'account_tree',
      helper: 'Map approved retailers to agents',
    },
    {
      label: 'Retailer Activation',
      route: 'retailer-activation',
      icon: 'bolt',
      helper: 'Commit agent stock to retailers',
    },
    {
      label: 'Distributor',
      route: 'distributor',
      icon: 'local_shipping',
      helper: 'Allocate alternate channel inventory',
    },
    {
      label: 'Licences',
      route: 'licences',
      icon: 'verified',
      helper: 'Assign, renew, transfer, and retire',
    },
  ];

  appId = 'all';
  search = '';

  constructor(
    breakpointObserver: BreakpointObserver,
    accountService: AccountsService,
    public readonly store: AssignmentWorkspaceStore,
  ) {
    super(breakpointObserver, accountService);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.showContent = true;
    this.appId = this.store.selectedAppId;
    this.search = this.store.globalSearch;
  }

  get kpis(): AssignmentKpi[] {
    const summary = this.store.getSummary();

    return [
      { label: 'Agent Stock', value: String(summary.agentStockDevices), tone: 'info' },
      { label: 'Activated Devices', value: String(summary.activatedDevices), tone: 'success' },
      { label: 'Distributor Devices', value: String(summary.distributorDevices), tone: 'neutral' },
      { label: 'Unassigned Licences', value: String(summary.unassignedLicences), tone: 'warning' },
      { label: 'Expiring Soon', value: String(summary.expiringLicences), tone: 'danger' },
    ];
  }

  setAppContext(appId: string): void {
    this.store.selectedAppId = appId;
  }

  setGlobalSearch(search: string): void {
    this.store.globalSearch = search;
  }
}
