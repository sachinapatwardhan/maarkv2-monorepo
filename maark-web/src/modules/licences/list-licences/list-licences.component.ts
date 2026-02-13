import { Component, OnInit, ViewChild } from '@angular/core';
import {
  BillingsApiService,
  GPSDevicesApiService,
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
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { MatDialog } from '@angular/material/dialog';
import { SearchLicenceModel } from '../../../models/search/search-licence.model';
import { RenewLicencesDialogComponent } from '../renew-licences-dialog/renew-licences-dialog';
@Component({
  selector: 'app-list-licences',
  templateUrl: './list-licences.component.html',
  styleUrl: './list-licences.component.scss',
})
export class ListLicencesComponent
  extends BaseEntityListComponent<any>
  implements OnInit
{
  ACTION_MODE = ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchLicenceModel = new SearchLicenceModel();
  filterDescription = '';
  queryOptions: QueryRequestDto = {};
  isSearchVisible = true;
  deviceDetails: any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
    private readonly billingsService: BillingsApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService: SnackbarService,
    private dialogService: SharedDialogService,
    private dialog: MatDialog
  ) {
    super(breakpointObserver, accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();

    this.showContent = this.hasPermission('RENEW-MANAGEMENT.LISTING');
    this.addFlag = this.hasPermission('RENEW-MANAGEMENT.CREATE');
    this.editFlag = this.hasPermission('RENEW-MANAGEMENT.UPDATE');
    this.deleteFlag = this.hasPermission('RENEW-MANAGEMENT.DELETE');

    this.displayedColumns = [
      'id',
      'deviceInfo',
      'simInfo',
      'userInfo',
      'licenceInfo',
      'recentActivity',
      'assistance',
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
  async onFilterChangeTriggered(updateFilter: SearchLicenceModel) {
    if (updateFilter.close) {
      this.isSearchVisible = false;
    }
    this.filter = updateFilter;
    this.paginator.firstPage();
    this.setPagination(1, this.pageSize);
    this.loadData();
  }
  async generateQueryOptions() {
    if (!this.filter) {
      return;
    }

    let searchAppJson = `{"field":"app.id","operator":"eq","value":"${this.accountService.getAppId()}","combine":"and"}`;
    let searchDeviceJson = '';
    if (this.filter.device && this.filter.device.length > 0) {
      searchDeviceJson = `{"field":"gpsDevice.deviceId","operator":"like","value":"${this.filter.device}","combine":"and"}`;
    }
    let searchUserJson = '';
    if (this.filter.user && this.filter.user.length > 0) {
      searchUserJson = `{"field":"user.email","operator":"like","value":"${this.filter.user}","combine":"and"}`;
    }
    let searchDistributorsJson = '';
    if (this.filter.distributor && this.filter.distributor.length > 0) {
      searchDistributorsJson = `{"field":"distributor.id","operator":"in","value":"${this.filter.distributor}","combine":"and"}`;
    }

    this.queryOptions.filtersJson = `[${this.commonServie.concatJsonStrings(
      searchAppJson,
      searchDeviceJson,
      searchUserJson,
      searchDistributorsJson
    )}]`;

    // this.queryOptions.sortJson ='[{"field":"expiryDate","order":"DESC"}]';
    this.queryOptions.paginationJson = `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    this.queryOptions.propertyJson = '';
    if (this.filter.licenceStatus && this.filter.licenceStatus.length > 1) {
      this.queryOptions.propertyJson = `{"name":"licenceStatus","value":"${this.filter.licenceStatus}"}`;
    }
  }
  async loadData() {
    await this.generateQueryOptions();
    this.isLoading = true;
    this.billingsService.getAllLicences(this.queryOptions).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error', 'Failure', res.message);
        }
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
      'Successfully Fetched Devices'
    );
    this.entities = res.data?.result ?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex + 1, event.pageSize);
    this.loadData();
  }

  downloadExcel() {
    this.generateQueryOptions();
    this.billingsService
      .downloadLicencesExcel(this.queryOptions)
      .subscribe((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'renew.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      });
  }
  openRenewLicencesDialog(userId: number) {
    const dialogRef = this.dialog.open(RenewLicencesDialogComponent, {
      width: '600px',
      disableClose: true,
      data: userId,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log('File import completed.');
      }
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
  toggleDetails(id: any): void {
    this.deviceDetails = { id: id, name: 'sachin', lastName: 'Patwardhan' };
  }
}
