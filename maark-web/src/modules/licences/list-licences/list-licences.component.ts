import { Component, OnInit, ViewChild } from '@angular/core';
import {
  BillingsApiService,
  GPSDevicesApiService,
} from '@bugz-mono/shared-services';
import { SendRenewEmailDto, SingleResponseDto } from '@bugz-mono/shared-dtos';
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
import { SelectionModel } from '@angular/cdk/collections';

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
  selection = new SelectionModel<any>(true, []);
  selectedCount = 0;
  queryOptions: QueryRequestDto = {};
  isSearchVisible = true;
  deviceDetails: any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
    private readonly billingsApiService: BillingsApiService,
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

    let searchAppJson = `{"field":"idApp","operator":"eq","value":"${this.accountService.getAppId()}","combine":"and"}`;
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
    this.billingsApiService.getAllLicences(this.queryOptions).subscribe({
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
    if (res.data?.resultCount > 0) {
      this.entities = res.data?.result ?? [];
    }
    this.dataSourceFilteredLength = res.data?.resultCount;
    this.selection.clear();
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex + 1, event.pageSize);
    this.loadData();
  }
  async updateSelectionCount() {
    this.selectedCount = this.entities.filter((x) => x.selected).length;
  }
  isAllSelected(): boolean {
    const numSelected = this.selection?.selected?.length || 0;
    const numRows = this.entities?.length || 0;
    return numSelected === numRows && numRows > 0;
  }
  masterToggle(): void {
    if (!this.entities) return;

    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.entities.forEach((row) => this.selection.select(row));
    }
  }
  toggleRow(row: any): void {
    this.selection.toggle(row);
  }

  isSelected(row: any): boolean {
    return this.selection.isSelected(row);
  }

  async sendEmail() {
    console.log('selected devices: ', this.selection.selected.length);
    if (this.selection.selected.length === 0) {
      return this.snackbarService.showMessage(
        'error',
        'Failure',
        'Please select at least one device'
      );
    }
    const idApp = Number(localStorage.getItem('appId'));
    const selectedProducts = this.selection.selected.map((x) => {
      const licence = x.device?.licences?.[0];

      return {
        deviceId: x.deviceId,
        vehicleName: x.vehicleName,
        expiryDate: licence?.expiryDate,
        idUser: x.idUser,
        idApp: x.idApp,
        email: x.user?.email,
        appName: x.device?.appName,
      };
    });

    console.log('selectedProducts: ', selectedProducts);
    const dto: SendRenewEmailDto = {
      idApp: Number(localStorage.getItem('appId')),
      lstRenewalList: selectedProducts,
    };
    console.log('DTO: ', dto);
    this.billingsApiService.sendEmailNotification(dto).subscribe({
      next: (res: SingleResponseDto<any>) => {
        console.log('update response:', res);
        if (!res.success) {
          this.dialogService.openAlertDialog(
            'warning',
            'Send email failed',
            res.message
          );
          return;
        }

        this.dialogService.openAlertDialog(
          'success',
          'Success',
          `Send Email success!!`
        );
        // this.location.back();
      },
      error: (err) => {
        this.snackbarService.showMessage('info', 'Unable to send emails.');
      },
    });
  }

  downloadExcel() {
    this.generateQueryOptions();
    this.billingsApiService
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
