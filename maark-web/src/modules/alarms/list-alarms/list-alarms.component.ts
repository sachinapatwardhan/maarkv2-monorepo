import { Component, OnInit, ViewChild } from '@angular/core';
import {
  AlarmsApiService,
  CustomersApiService,
} from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { MatSidenav } from '@angular/material/sidenav';
import { SearchAlarmModel } from '../../../models/search/search-alarm.model';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { SearchCustomerModel } from '../../../models/search/search-customer.model';
import { Tblvehicle } from '@bugz-mono/shared-database';
import { start } from 'repl';

@Component({
  selector: 'app-list-alarms',
  templateUrl: './list-alarms.component.html',
  styleUrl: './list-alarms.component.scss',
})
export class ListAlarmsComponent
  extends BaseEntityListComponent<any>
  implements OnInit
{
  ACTION_MODE = ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  showDetails = true;
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchAlarmModel = new SearchAlarmModel();
  filterDescription: string[] = [];
  queryOptions: QueryRequestDto = {};
  selectedVehicle?: Tblvehicle;
  deviceDetails: any;
  panelExpanded = true;
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
    private readonly alarmService: AlarmsApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService: SnackbarService,
    private dialogService: SharedDialogService
  ) {
    super(breakpointObserver, accountService);
  }

  override ngOnInit(): void {
    super.ngOnInit();

    this.showContent = this.hasPermission('ALARM.LISTING');
    this.addFlag = this.hasPermission('ALARM.CREATE');
    this.editFlag = this.hasPermission('ALARM.UPDATE');
    this.deleteFlag = this.hasPermission('ALARM.DELETE');

    this.displayedColumns = [
      'id',
      'datetime',
      'alarmCode',
      'deviceId',
      'latitude',
      'longitude',
      'gpsPositioning',
      'status',
      'createdDate',
      'action',
    ];
    this.loadData();
  }
  protected override onBreakpointChange(): void {
    if (this.isSmallScreen) {
      this.setDisplayMode(DISPLAY_MODE.CARD_VIEW);
    } else {
      this.setDisplayMode(DISPLAY_MODE.LIST_VIEW);
      this.loadData();
    }
  }
  getVehicleTypeIcon(type: string): string {
    return this.commonServie.getVehicleTypeIcon(type);
  }

  async onFilterChangeTriggered(updateFilter: SearchAlarmModel) {
    if (this.isDeviceIdInvalid()) {
      this.panelExpanded = true;
      this.panel?.open();
    }
    if (updateFilter.close) {
      this.panel?.toggle();
    }
    this.filter = updateFilter;
    this.paginator.firstPage();
    this.setPagination(1, this.pageSize);
    this.loadData();
  }

  async onDataSaveTriggered(row: any) {
    this.paginator.firstPage();
    this.setPagination(1, this.pageSize);
    this.loadData();
  }
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch (col) {
        case 'device:':
          this.filter.deviceId = '';
          break;
        case 'date:':
          this.filter.startDate = null;
          this.filter.endDate = null;
          break;
        case 'code:':
          this.filter.alarmCode = '';
          break;
        case 'status:':
          this.filter.status = '';
          break;
        case 'positioning:':
          this.filter.gpsPositioning = '';
          break;
        default:
          return;
      }
      this.paginator.firstPage();
      this.setPagination(1, this.pageSize);
      this.loadData();
    }
  }

  async generateDescription() {
    this.filterDescription = [];
    if (this.filter.deviceId && this.filter.deviceId.length > 0) {
      this.filterDescription.push(`device: '${this.filter?.deviceId}'`);
    }
    if (this.filter.startDate && this.filter.endDate) {
      const startDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(this.filter.startDate);
      const endDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(this.filter.endDate);
      this.filterDescription.push(`date: '${startDate}'-${endDate}`);
    }
    if (this.filter?.alarmCode && this.filter.alarmCode.length > 0) {
      this.filterDescription.push(`code: '${this.filter?.alarmCode}'`);
    }
    if (this.filter?.gpsPositioning && this.filter.gpsPositioning.length > 0) {
      this.filterDescription.push(
        `positioning: '${this.filter?.gpsPositioning}'`
      );
    }
    if (this.filter?.status && this.filter.status.length > 0) {
      this.filterDescription.push(`status: '${this.filter?.status}'`);
    }
    return;
  }
  async generateQueryOptions() {
    if (!this.filter) {
      return;
    }
    let searchDeviceJson = '';
    let searchStartDateJson = '';
    let searchEndDateJson = '';
    let searchCodesJson = '';
    let searchGpsPositioning = '';
    let searchStatusJson = '';

    let searchAppJson = `{"field":"app.id","operator":"eq","value":"${this.accountService.getAppId()}","combine":"and"}`;
    if (this.filter.deviceId && this.filter.deviceId.length > 0) {
      searchDeviceJson = `{"field":"deviceId","operator":"like","value":"${
        this.filter.deviceId
      }","combine":"${this.commonServie.combineAndOr(
        this.filter.anddeviceId
      )}"}`;
    }
    if (this.filter.startDate) {
      const startDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(this.filter.startDate);
      searchStartDateJson = `{"field":"datetime","operator":"gte","value":"${startDate}","combine":"and"}`;
    }
    if (this.filter.endDate) {
      const endDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(this.filter.endDate);
      searchEndDateJson = `{"field":"datetime","operator":"lte","value":"${endDate}","combine":"and"}`;
    }
    if (this.filter.alarmCode && this.filter.alarmCode.length > 0) {
      searchCodesJson = `{"field":"alarmCode","operator":"in","value":"${
        this.filter.alarmCode
      }","combine":"${this.commonServie.combineAndOr(
        this.filter.andAlarmCode
      )}"}`;
    }
    if (this.filter.gpsPositioning && this.filter.gpsPositioning.length > 0) {
      searchGpsPositioning = `{"field":"gpsPositioning","operator":"in","value":"${
        this.filter.gpsPositioning
      }","combine":"${this.commonServie.combineAndOr(
        this.filter.andGpsPositioning
      )}"}`;
    }
    if (this.filter.status && this.filter.status.length > 0) {
      searchStatusJson = `{"field":"status","operator":"in","value":"${
        this.filter.status
      }","combine":"${this.commonServie.combineAndOr(this.filter.andStatus)}"}`;
    }
    this.queryOptions.filtersJson = `[${this.commonServie.concatJsonStrings(
      searchAppJson,
      searchDeviceJson,
      searchStartDateJson,
      searchEndDateJson,
      searchCodesJson,
      searchGpsPositioning,
      searchStatusJson
    )}]`;

    this.queryOptions.sortJson = '[{"field":"datetime","order":"DESC"}]';
    this.queryOptions.paginationJson = `{"page":${this.pageNo},"limit":${this.pageSize}}`;
  }
  isDeviceIdInvalid(): boolean {
    const deviceId = this.filter?.deviceId;
    return (
      deviceId === null ||
      deviceId === undefined ||
      (typeof deviceId === 'string' && deviceId.trim() === '')
    );
  }
  async loadData() {
    await this.generateQueryOptions();
    await this.generateDescription();
    const deviceId = this.filter?.deviceId;
    if (
      deviceId === null ||
      deviceId === undefined ||
      (typeof deviceId === 'string' && deviceId.trim() === '')
    ) {
      return;
    }
    this.isLoading = true;
    this.alarmService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        // console.log('alarms response:',res);
        if (!res.success) {
          this.snackbarService.showMessage('error', 'Failure', res.message);
        }
        console.log('alarms response:', res);
        return this.reapplyDataSource(res);
      },
      error: (err) => {
        this.snackbarService.showMessage('error', 'Failure', err.message);
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }
  reapplyDataSource(res: any): void {
    this.snackbarService.showMessage(
      'success',
      `${res.data?.resultCount} found`,
      'Successfully Fetched Alarms'
    );
    this.entities = res.data?.result ?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
    if (res.data?.resultCount > 0) {
      this.selectedVehicle = res.data?.result[0];
    }
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex + 1, event.pageSize);
    this.loadData();
  }
  onRowDoubleClick(vehicle: any): void {
    this.selectedVehicle = vehicle;
  }
  onRowClick(vehicle: any): void {
    this.selectedVehicle = vehicle;
  }
  downloadExcel() {
    this.generateQueryOptions();
    this.alarmService.downloadExcel(this.queryOptions).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'alarms.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
  onActionClick(mode: ACTION_MODE, id?: number) {
    switch (mode) {
      case ACTION_MODE.ADD:
        this.router.navigate([`../${mode}`], { relativeTo: this.route });
        break;
      case ACTION_MODE.EDIT:
        this.router.navigate([`../${mode}`, id], { relativeTo: this.route });
        break;
      case ACTION_MODE.VIEW:
        this.router.navigate([`../${mode}`, id], { relativeTo: this.route });
        break;
      case ACTION_MODE.DELETE:
        break;
    }
  }
  toggleDrawer(status: boolean): void {
    this.showDetails = status;
    this.drawer.toggle();
  }
}
