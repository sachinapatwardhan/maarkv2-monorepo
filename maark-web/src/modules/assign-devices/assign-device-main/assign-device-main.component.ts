import { Component, OnInit, ViewChild } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionPanel } from '@angular/material/expansion';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import {
  CreateDeviceAssignmentDto,
  DeviceAssignmentListItemDto,
  DeviceAssignmentListQueryDto,
  DeviceAssignmentStatus,
} from '@bugz-mono/shared-dtos';
import { DeviceAssignmentsApiService } from '@bugz-mono/shared-services';
import { SearchAssignDeviceModel } from '../../../models/search/search-assign-device.model';
import { AccountsService } from '../../../services/account.service';
import { SnackbarService } from '../../../services/snackbar.service';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { DISPLAY_MODE } from '../../../shared/common.enum';
import { AssignDeviceExcelImportDialogComponent } from '../assign-device-import-dialog/assign-device-import-dialog';

@Component({
  selector: 'app-assign-device-main',
  templateUrl: './assign-device-main.component.html',
  styleUrl: './assign-device-main.component.scss',
})
export class AssignDeviceMainComponent
  extends BaseEntityListComponent<DeviceAssignmentListItemDto>
  implements OnInit
{
  DISPLAY_MODE = DISPLAY_MODE;
  DeviceAssignmentStatus = DeviceAssignmentStatus;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchAssignDeviceModel = new SearchAssignDeviceModel();
  filterDescription: string[] = [];
  queryOptions: DeviceAssignmentListQueryDto = {};
  rowPending: Record<string, boolean> = {};

  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly deviceAssignmentsApiService: DeviceAssignmentsApiService,
    accountService: AccountsService,
    private readonly snackbarService: SnackbarService,
    private readonly dialog: MatDialog
  ) {
    super(breakpointObserver, accountService);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.showContent = this.hasPermission('ASSIGN-DEVICE.LISTING');
    this.addFlag = this.hasPermission('ASSIGN-DEVICE.CREATE');
    this.editFlag = this.hasPermission('ASSIGN-DEVICE.UPDATE');
    this.displayedColumns = [
      'id',
      'device',
      'sim',
      'app',
      'assignedAgent',
      'status',
      'created',
      'action',
    ];
    this.filter.appId = this.accountService.getAppId();
    this.filter.appName = this.accountService.getAppName() ?? undefined;
    this.loadData();
  }

  protected override onBreakpointChange(): void {
    if (this.isSmallScreen) {
      this.setDisplayMode(DISPLAY_MODE.CARD_VIEW);
    } else {
      this.setDisplayMode(DISPLAY_MODE.LIST_VIEW);
    }
  }

  async onFilterChangeTriggered(updateFilter: SearchAssignDeviceModel) {
    if (updateFilter.close) {
      this.panel?.close();
    }
    this.filter = updateFilter;
    this.paginator?.firstPage();
    this.setPagination(1, this.pageSize);
    this.loadData();
  }

  async generateDescription() {
    this.filterDescription = [];
    if (this.filter.appName) {
      this.filterDescription.push(`app: '${this.filter.appName}'`);
    }
    if (this.filter.search) {
      this.filterDescription.push(`search: '${this.filter.search}'`);
    }
    if (this.filter.agentLabel) {
      this.filterDescription.push(`agent: '${this.filter.agentLabel}'`);
    }
    if (this.filter.assignmentStatus !== DeviceAssignmentStatus.ALL) {
      this.filterDescription.push(`status: '${this.filter.assignmentStatus}'`);
    }
  }

  removeFilter(chip: string): void {
    const key = chip.split(':')[0];
    switch (key) {
      case 'app':
        this.filter.appId = this.accountService.getAppId();
        this.filter.appName = this.accountService.getAppName() ?? undefined;
        break;
      case 'search':
        this.filter.search = '';
        break;
      case 'agent':
        this.filter.agentId = null;
        this.filter.agentLabel = '';
        break;
      case 'status':
        this.filter.assignmentStatus = DeviceAssignmentStatus.ALL;
        break;
      default:
        return;
    }
    this.paginator?.firstPage();
    this.setPagination(1, this.pageSize);
    this.loadData();
  }

  async generateQueryOptions() {
    this.queryOptions = {
      page: this.pageNo,
      pageSize: this.pageSize,
      search: this.filter.search?.trim() || undefined,
      appId: this.filter.appId,
      appName: this.filter.appName,
      agentId: this.filter.agentId,
      assignmentStatus: this.filter.assignmentStatus,
      sortField: 'createdAt',
      sortDirection: 'DESC',
    };
  }

  async loadData() {
    await this.generateQueryOptions();
    await this.generateDescription();
    this.isLoading = true;
    this.deviceAssignmentsApiService.getDevices(this.queryOptions).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error', 'Failure', res.message);
          this.isLoading = false;
          return;
        }
        this.entities = res.data?.result ?? [];
        this.dataSourceFilteredLength = res.data?.resultCount ?? 0;
      },
      error: (err) => {
        this.snackbarService.showMessage('error', 'Failure', err.message);
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex + 1, event.pageSize);
    this.loadData();
  }

  canAssign(row: DeviceAssignmentListItemDto): boolean {
    return (
      !!this.filter.agentId &&
      row.assignmentStatus === DeviceAssignmentStatus.UNASSIGNED &&
      this.addFlag &&
      !this.rowPending[row.deviceId ?? '']
    );
  }

  canUnassign(row: DeviceAssignmentListItemDto): boolean {
    return (
      row.assignmentStatus ===
        DeviceAssignmentStatus.ASSIGNED_TO_SELECTED_AGENT &&
      this.editFlag &&
      !this.rowPending[row.deviceId ?? '']
    );
  }

  assignDevice(row: DeviceAssignmentListItemDto): void {
    if (!row.deviceId || !this.filter.agentId) {
      this.snackbarService.showMessage(
        'error',
        'Failure',
        'Select a Sales Agent first.'
      );
      return;
    }

    const dto: CreateDeviceAssignmentDto = {
      deviceId: row.deviceId,
      agentId: this.filter.agentId,
      appId: this.filter.appId,
      appName: this.filter.appName,
    };

    this.rowPending[row.deviceId] = true;
    this.deviceAssignmentsApiService.assignDevice(dto).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error', 'Failure', res.message);
          return;
        }
        this.snackbarService.showMessage('success', 'Success', res.message);
        this.loadData();
      },
      error: (err) => {
        this.snackbarService.showMessage('error', 'Failure', err.message);
      },
      complete: () => {
        this.rowPending[row.deviceId ?? ''] = false;
      },
    });
  }

  unassignDevice(row: DeviceAssignmentListItemDto): void {
    if (!row.deviceId || !row.assignedAgent?.id) {
      return;
    }

    this.rowPending[row.deviceId] = true;
    this.deviceAssignmentsApiService
      .unassignDevice(row.deviceId, row.assignedAgent.id, this.filter.appId)
      .subscribe({
        next: (res) => {
          if (!res.success) {
            this.snackbarService.showMessage('error', 'Failure', res.message);
            return;
          }
          this.snackbarService.showMessage('success', 'Success', res.message);
          this.loadData();
        },
        error: (err) => {
          this.snackbarService.showMessage('error', 'Failure', err.message);
        },
        complete: () => {
          this.rowPending[row.deviceId ?? ''] = false;
        },
      });
  }

  getStatusLabel(status?: DeviceAssignmentStatus): string {
    switch (status) {
      case DeviceAssignmentStatus.UNASSIGNED:
        return 'Unassigned';
      case DeviceAssignmentStatus.ASSIGNED_TO_SELECTED_AGENT:
        return 'Assigned To Selected Agent';
      case DeviceAssignmentStatus.ASSIGNED_TO_OTHER_AGENT:
        return 'Assigned To Other Agent';
      case DeviceAssignmentStatus.ACTIVATED:
        return 'Activated';
      default:
        return 'All Devices';
    }
  }

  getStatusClass(status?: DeviceAssignmentStatus): string {
    switch (status) {
      case DeviceAssignmentStatus.UNASSIGNED:
        return 'status-unassigned';
      case DeviceAssignmentStatus.ASSIGNED_TO_SELECTED_AGENT:
        return 'status-selected';
      case DeviceAssignmentStatus.ASSIGNED_TO_OTHER_AGENT:
        return 'status-other';
      case DeviceAssignmentStatus.ACTIVATED:
        return 'status-activated';
      default:
        return '';
    }
  }

  downloadTemplate() {
    this.deviceAssignmentsApiService.downloadTemplate().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'AssignDeviceTemplate.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.snackbarService.showMessage('error', 'Failure', err.message);
      },
    });
  }

  openImportDialog() {
    const dialogRef = this.dialog.open(AssignDeviceExcelImportDialogComponent, {
      width: '720px',
      disableClose: true,
      data: {
        appId: this.filter.appId,
        appName: this.filter.appName,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.refresh) {
        this.loadData();
      }
    });
  }
}
