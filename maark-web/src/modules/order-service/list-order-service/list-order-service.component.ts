import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import {
  GpsDataApiService,
  GPSDevicesApiService,
  OrderServiceApiService,
} from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { DeviceInfoDto, QueryRequestDto } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { MatSidenav } from '@angular/material/sidenav';
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { MatDialog } from '@angular/material/dialog';
import { SearchGpsDataModel } from 'maark-web/src/models/search/search-gps-data.model';
import { SearchOrderServiceModel } from 'maark-web/src/models/search/search-order-service.model';

@Component({
  selector: 'app-list-order-service',
  templateUrl: './list-order-service.component.html',
  styleUrl: './list-order-service.component.scss',
})
export class ListOrderServiceComponent
  extends BaseEntityListComponent<any>
  implements OnInit, AfterViewInit
{
  ACTION_MODE = ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;

  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  @ViewChild('mapContainer', { static: false }) mapContainer!: any;
  map!: google.maps.Map;
  polyline!: google.maps.Polyline;

  filter: SearchOrderServiceModel = new SearchOrderServiceModel();
  filterDescription: string[] = [];
  queryOptions: QueryRequestDto = {};
  orderTotalSum: number = 0;
  deviceDetails: any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonService: CommonService,
    private router: Router,
    private route: ActivatedRoute,
    private orderApiService: OrderServiceApiService,
    accountService: AccountsService,
    private snackbarService: SnackbarService,
    private dialogService: SharedDialogService,
    private dialog: MatDialog
  ) {
    super(breakpointObserver, accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();
    this.showContent = this.hasPermission('ORDER.LISTING');
    this.addFlag = this.hasPermission('ORDER.CREATE');
    this.editFlag = this.hasPermission('ORDER.UPDATE');
    this.deleteFlag = this.hasPermission('ORDER.DELETE');

    this.displayedColumns = [
      'id',
      'purchaseOrderNumber',
      'appName',
      'createdDate',
      'orderTotal',
      'orderNotes',
      'status',
    ];
    this.loadData();

    this.displayModeChanged.subscribe((mode: DISPLAY_MODE) => {
      console.log('display mode to browse');
      if (mode === DISPLAY_MODE.BROWSER_VIEW) {
        this.loadData();
      }
    });
  }
  ngAfterViewInit(): void {}

  protected override onBreakpointChange(): void {
    if (this.isSmallScreen) {
      this.setDisplayMode(DISPLAY_MODE.CARD_VIEW);
    } else {
      this.setDisplayMode(DISPLAY_MODE.LIST_VIEW);
      this.loadData();
    }
  }

  transformDirection(direction: string | undefined): string {
    return direction ? direction.replace('-', '').toLowerCase() : '';
  }

  onRowDoubleClick(id: number): void {
    this.onActionClick(ACTION_MODE.EDIT, id);
  }
  getStatusTooltip(element: any): string {
    return `Status:${element.status}        Remarks:${element.remark}`;
  }

  panelExpanded = true; // Initialize as open by default

  async onFilterChangeTriggered(updateFilter: SearchDeviceModel) {
    if (updateFilter.close) {
      this.panel?.toggle();
    }
    this.filter = updateFilter;
    this.paginator.firstPage();
    this.setPagination(1, this.pageSize);
    this.loadData();
  }

  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch (col) {
        case 'createdOnUtc:':
          this.filter.startDate = null;
          this.filter.endDate = null;
          break;
        case 'status:':
          this.filter.orderServiceStatus = '';
          break;
        case 'country:':
          this.filter.country = [];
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
    // if (this.filter.deviceId && this.filter.deviceId.length > 0) {
    //   this.filterDescription.push(`device: '${this.filter?.deviceId}'`);
    // }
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
      this.filterDescription.push(`createdOnUtc: '${startDate}'-'${endDate}'`);
    }
    if (
      this.filter?.orderServiceStatus &&
      this.filter.orderServiceStatus.length > 0
    ) {
      this.filterDescription.push(
        `status: '${this.filter?.orderServiceStatus}'`
      );
    }
    if (this.filter?.country && this.filter.country.length > 0) {
      this.filterDescription.push(`country: '${this.filter?.countryNames}'`);
    }
    return;
  }
  async generateQueryOptions() {
    if (!this.filter) {
      return;
    }
    let searchStatusJson = '';
    let searchStartDateJson = '';
    let searchEndDateJson = '';
    let searchCountryJson = '';

    if (this.filter.startDate) {
      const startDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(this.filter.startDate);
      // console.log('formatted date:', startDate);
      searchStartDateJson = `{"field":"createdOnUtc","operator":"gte","value":"${startDate}","combine":"and"}`;
    }
    if (this.filter.endDate) {
      const endDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(this.filter.endDate);
      // console.log('formatted date:', endDate);
      searchEndDateJson = `{"field":"createdOnUtc","operator":"lte","value":"${endDate}","combine":"and"}`;
    }
    if (
      this.filter.orderServiceStatus &&
      this.filter.orderServiceStatus.length > 0
    ) {
      searchStatusJson = `{"field":"status.orderStatus","operator":"in","value":"${
        this.filter.orderServiceStatus
      }","combine":"${this.commonService.combineAndOr(
        this.filter.andOrderServiceStatus
      )}"}`;
    }

    if (this.filter.country && this.filter.country.length > 0) {
      const countryValue =
        this.filter.countryNames && this.filter.countryNames.length > 0
          ? this.filter.countryNames
          : this.filter.country.join(',');
      searchCountryJson = `{"field":"user.country","operator":"in","value":"${countryValue}","combine":"${this.commonService.combineAndOr(
        this.filter.andCountry
      )}"}`;
    }
    this.queryOptions.filtersJson = `[${this.commonService.concatJsonStrings(
      searchStatusJson,
      searchCountryJson,
      searchStartDateJson,
      searchEndDateJson
    )}]`;
    this.queryOptions.sortJson = '[{"field":"createdOnUtc","order":"ASC"}]';
    this.queryOptions.paginationJson = `{"page":${this.pageNo},"limit":${this.pageSize}}`;
  }

  async loadData() {
    await this.generateQueryOptions();
    await this.generateDescription();

    this.isLoading = true;
    this.orderApiService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error', 'Failure', res.message);
        }
        return this.reapplyDataSource(res);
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

  reapplyDataSource(res: any): void {
    this.snackbarService.showMessage(
      'success',
      `${res.data?.resultCount} found`,
      'Successfully Fetched'
    );
    this.entities = res.data?.result ?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
    this.orderTotalSum = this.entities.reduce(
      (sum, o) => sum + o.orderTotal,
      0
    );
  }

  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex + 1, event.pageSize);
    this.loadData();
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
  toggleDetails(id: any): void {
    this.deviceDetails = { id: id, name: 'sachin', lastName: 'Patwardhan' };
  }

  downloadExcel() {
    this.generateQueryOptions();
    this.isLoading = true;
    this.orderApiService.downloadExcel(this.queryOptions).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'orderService.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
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
}
