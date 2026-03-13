import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import {
  AppInfoApiService,
  DeviceAssignmentsApiService,
} from '@bugz-mono/shared-services';
import {
  DeviceAssignmentAgentDto,
  DeviceAssignmentStatus,
} from '@bugz-mono/shared-dtos';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchAssignDeviceModel } from '../../../models/search/search-assign-device.model';
import { BaseSearchComponent } from 'maark-web/src/shared/base-components/base-search.component';
import { AccountsService } from 'maark-web/src/services/account.service';

@Component({
  selector: 'app-search-assign-devices',
  templateUrl: './search-assign-devices.component.html',
  styleUrls: ['./search-assign-devices.component.scss'],
})
export class SearchAssignDevicesComponent extends BaseSearchComponent implements OnInit {
  private snackBar = inject(MatSnackBar);

  @Input() filter: SearchAssignDeviceModel = new SearchAssignDeviceModel();
  @Output() onFilterChange = new EventEmitter<SearchAssignDeviceModel>();

  apps?: any[] = [];
  agents: DeviceAssignmentAgentDto[] = [];
  agentSearch = '';
  readonly statusOptions = [
    { value: DeviceAssignmentStatus.ALL, label: 'All Devices' },
    { value: DeviceAssignmentStatus.UNASSIGNED, label: 'Unassigned' },
    {
      value: DeviceAssignmentStatus.ASSIGNED_TO_SELECTED_AGENT,
      label: 'Assigned To Selected Agent',
    },
    {
      value: DeviceAssignmentStatus.ASSIGNED_TO_OTHER_AGENT,
      label: 'Assigned To Other Agent',
    },
    { value: DeviceAssignmentStatus.ACTIVATED, label: 'Activated' },
  ];

  private agentSearchTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly appInfoService: AppInfoApiService,
    private readonly deviceAssignmentsApiService: DeviceAssignmentsApiService,
    accountService: AccountsService
  ) {
    super(accountService);
  }

  ngOnInit(): void {
    if (!this.filter.appId && !this.isSuperAdmin()) {
      this.filter.appId = this.accountService.getAppId();
      this.filter.appName = this.accountService.getAppName() ?? undefined;
    }
    this.loadApps();
    this.loadAgents();
  }

  loadApps(): void {
    if (!this.isSuperAdmin()) {
      return;
    }

    this.appInfoService.getList().subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackBar.open(res.message, 'Error');
          return;
        }
        this.apps = res.data?.result ?? [];
      },
      error: () => {
        this.snackBar.open('Unable to get apps.', 'API Error');
      },
    });
  }

  loadAgents(search = ''): void {
    const appId = this.filter.appId ?? this.accountService.getAppId();
    if (!appId) {
      this.agents = [];
      return;
    }

    this.deviceAssignmentsApiService.autocompleteAgents(search, appId).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackBar.open(res.message, 'Error');
          return;
        }
        this.agents = res.data?.result ?? [];
      },
      error: () => {
        this.snackBar.open('Unable to get Sales Agents.', 'API Error');
      },
    });
  }

  onAppChange(): void {
    if (this.isSuperAdmin()) {
      const app = this.apps?.find((item) => item.id === this.filter.appId);
      this.filter.appName = app?.name;
    }
    this.filter.agentId = null;
    this.filter.agentLabel = '';
    this.agentSearch = '';
    this.loadAgents();
    this.onModelChange();
  }

  onAgentSelectionChange(): void {
    const agent = this.agents.find((item) => item.id === this.filter.agentId);
    this.filter.agentLabel =
      agent?.username || agent?.email || agent?.profileName || '';
    this.onModelChange();
  }

  onAgentSearchChange(value: string): void {
    this.agentSearch = value;
    if (this.agentSearchTimer) {
      clearTimeout(this.agentSearchTimer);
    }
    this.agentSearchTimer = setTimeout(() => {
      this.loadAgents(value);
    }, 250);
  }

  onModelChange(): void {
    this.filter.close = false;
    this.onFilterChange.emit(this.filter);
  }

  triggerSearch(): void {
    this.filter.close = true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters(): void {
    this.filter = new SearchAssignDeviceModel();
    if (!this.isSuperAdmin()) {
      this.filter.appId = this.accountService.getAppId();
      this.filter.appName = this.accountService.getAppName() ?? undefined;
    }
    this.agentSearch = '';
    this.agents = [];
    this.loadAgents();
    this.onFilterChange.emit(this.filter);
  }
}
