import { Component, OnInit, ViewChild } from '@angular/core';
import { VehiclesApiService } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ACTION_MODE,
  DISPLAY_MODE,
  USER_ROLE,
} from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto, VehicleInfoDto } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { MatSidenav } from '@angular/material/sidenav';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { SearchVehicleModel } from '../../../models/search/search-vehicle.model';
import { Location } from '@angular/common';
import { ConfirmationDialogComponent } from 'maark-web/src/shared/confirmation-dialog/confirmation-dialog';
import { MatDialog } from '@angular/material/dialog';
import { VehicleImportDialogComponent } from '../vehicle-import-dialog/vehicle-import-dialog';

@Component({
  selector: 'app-list-vehicles',
  templateUrl: './list-vehicles.component.html',
  styleUrl: './list-vehicles.component.scss',
})
export class ListVehiclesComponent
  extends BaseEntityListComponent<any[]>
  implements OnInit
{
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  ACTION_MODE = ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  showDetails = true;
  filterDescription: string[] = [];
  filter: SearchVehicleModel = new SearchVehicleModel();
  queryOptions: QueryRequestDto = {};
  selectedVehicle?: VehicleInfoDto;
  deviceDetails: any;

  constructor(
    breakpointObserver: BreakpointObserver,
    private location: Location,
    private readonly commonService: CommonService,
    private readonly vehicleService: VehiclesApiService,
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
    this.route.queryParams.subscribe((params) => {
      this.filter.email = params['email'];
    });
    this.showContent = this.hasPermission('VEHICLES.LISTING');
    this.addFlag = this.hasPermission('VEHICLES.CREATE');
    this.editFlag = this.hasPermission('VEHICLES.UPDATE');
    this.deleteFlag = this.hasPermission('VEHICLES.DELETE');

    this.showContent = true;
    this.displayedColumns = [
      'id',
      'user',
      'vehicle',
      'device',
      'sim',
      'activationDate',
      'renewaldate',
      'handshakDatetime',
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
  openSidenav() {
    this.drawer.open();
  }
  getStatusTooltip(element?: any): string {
    let str = '';
    if (element && element.status) {
      str += `Vehicle Status:${element.status} `;
    }
    if (element && element.remark) {
      str += `Remark:${element.remark}`;
    }
    return str;
  }
  getVehicleTypeIcon(type: string): string {
    return this.commonService.getVehicleTypeIcon(type);
  }
  getIsOnlineIcon(type: any): string {
    switch (type) {
      case 0:
        return 'cancel';
        break;
      case 1:
        return 'check_circle';
        break;
    }
    return 'error';
  }
  async onFilterChangeTriggered(updateFilter: SearchVehicleModel) {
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
  async generateDescription() {
    this.filterDescription = [];
    if (this.filter?.app && this.filter.app.length > 0) {
      this.filterDescription.push(`app: '${this.filter?.appNames}'`);
    }
    if (this.filter?.vehicleGroup && this.filter.vehicleGroup.length > 0) {
      this.filterDescription.push(`group: '${this.filter?.vehicleGroups}'`);
    }
    if (this.filter.VehicleNo && this.filter.VehicleNo.length > 0) {
      this.filterDescription.push(`vehicle: '${this.filter?.VehicleNo}'`);
    }
    if (this.filter.deviceType && this.filter.deviceType.length > 0) {
      this.filterDescription.push(`device: '${this.filter?.deviceType}'`);
    }
    if (this.filter?.email) {
      this.filterDescription.push(`email: '${this.filter?.email}'`);
    }
    if (this.filter?.vehicleType && this.filter.vehicleType.length > 0) {
      this.filterDescription.push(`type: '${this.filter?.vehicleType}'`);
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
      this.filterDescription.push(`exp.date: '${startDate}'-'${endDate}'`);
    }
    return;
  }
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch (col) {
        case 'device:':
          this.filter.deviceType = '';
          break;
        case 'vehicle:':
          this.filter.VehicleNo = '';
          break;
        case 'type:':
          this.filter.vehicleType = '';
          break;
        case 'email:':
          this.filter.email = '';
          break;
        case 'exp.date:':
          this.filter.startDate = null;
          this.filter.endDate = null;
          break;
        case 'group:':
          this.filter.vehicleGroup = [];
          break;
        case 'app:':
          this.filter.app = [];
          break;
        default:
          return;
      }
      this.paginator.firstPage();
      this.setPagination(1, this.pageSize);
      this.loadData();
    }
  }
  async generateQueryOptions() {
    if (!this.filter) {
      return;
    }
    let searchAppJson = '';
    let searchVehicleStateJson = '';
    let searchStartDateJson = '';
    let searchEndDateJson = '';
    let searchEmailJson = '';
    let searchVehicleJson = '';
    let searchDeviceTypeJson = '';
    let searchVehicleTypeJson = '';
    let searchVehicleGroupJson = '';
    if (this.accountService.getRoleName() !== USER_ROLE.SUPER_ADMIN) {
      searchAppJson = `{"field":"user.idApp","operator":"in","value":"${this.accountService.getAppId()}","combine":"and"}`;
    }
    if (this.filter.app && this.filter.app.length > 0) {
      searchAppJson = `{"field":"idApp","operator":"in","value":"${
        this.filter.app
      }","combine":"${this.commonService.combineAndOr(this.filter.andApp)}"}`;
    }
    if (this.filter.startDate) {
      const startDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(this.filter.startDate);
      console.log('formatted date:', startDate);
      searchStartDateJson = `{"field":"renewaldate","operator":"gte","value":"${startDate}","combine":"and"}`;
    }
    if (this.filter.endDate) {
      const endDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(this.filter.endDate);
      console.log('formatted date:', endDate);
      searchEndDateJson = `{"field":"renewaldate","operator":"lte","value":"${endDate}","combine":"and"}`;
    }

    if (this.filter.vehicleState && this.filter.vehicleState.length > 0) {
      if (this.filter.vehicleState === 'online') {
        searchVehicleStateJson = `{"field":"IsOnline","operator":"eq","value":"1","combine":"${this.commonService.combineAndOr(
          this.filter.andVehicleState
        )}"}`;
      }
      if (this.filter.vehicleState === 'offline') {
        searchVehicleStateJson = `{"field":"IsOnline","operator":"eq","value":"0","combine":"${this.commonService.combineAndOr(
          this.filter.andVehicleState
        )}"}`;
      }
    }
    if (this.filter.email && this.filter.email.length > 0) {
      searchEmailJson = `{"field":"user.email","operator":"like","value":"${
        this.filter.email
      }","combine":"${this.commonService.combineAndOr(
        this.filter.anddEmail
      )}"}`;
    }
    if (this.filter.VehicleNo && this.filter.VehicleNo.length > 0) {
      searchVehicleJson = `{"field":"name","operator":"like","value":"${
        this.filter.VehicleNo
      }","combine":"${this.commonService.combineAndOr(
        this.filter.andVehicleNo
      )}"}`;
    }
    if (this.filter.deviceType && this.filter.deviceType.length > 0) {
      searchDeviceTypeJson = `{"field":"deviceType","operator":"in","value":"${
        this.filter.deviceType
      }","combine":"${this.commonService.combineAndOr(
        this.filter.andDeviceType
      )}"}`;
    }
    if (this.filter.vehicleType && this.filter.vehicleType.length > 0) {
      searchVehicleTypeJson = `{"field":"vehicleType.type","operator":"in","value":"${
        this.filter.vehicleType
      }","combine":"${this.commonService.combineAndOr(
        this.filter.andVehicleType
      )}"}`;
    }
    if (this.filter.vehicleGroup && this.filter.vehicleGroup.length > 0) {
      searchVehicleGroupJson = `{"field":"idGroup","operator":"in","value":"${
        this.filter.vehicleGroup
      }","combine":"${this.commonService.combineAndOr(
        this.filter.andVehicleGroup
      )}"}`;
    }
    this.queryOptions.filtersJson = `[${this.commonService.concatJsonStrings(
      searchAppJson,
      searchEmailJson,
      searchVehicleJson,
      searchDeviceTypeJson,
      searchVehicleTypeJson,
      searchVehicleStateJson,
      searchStartDateJson,
      searchEndDateJson,
      searchVehicleGroupJson
    )}]`;

    this.queryOptions.sortJson = '[{"field":"createdDate","order":"DESC"}]';
    this.queryOptions.paginationJson = `{"page":${this.pageNo},"limit":${this.pageSize}}`;
  }
  async loadData() {
    if (this.showContent === false) return;
    await this.generateQueryOptions();
    await this.generateDescription();

    this.isLoading = true;
    this.vehicleService.getAll(this.queryOptions).subscribe({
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
  async onAddVehicleClick() {
    this.router.navigate(['pages/vehicles/add-generalinfo']);
  }
  async gotoViewDetails(vehicle: any) {
    this.selectedVehicle = vehicle;
    if (this.selectedVehicle?.id) {
      this.router.navigate(['pages/vehicles/edit-detailinfo'], {
        queryParams: { id: this.selectedVehicle?.id },
      });
    }
  }
  async gotoViewLocation(vehicle: any) {
    this.selectedVehicle = vehicle;
    if (this.selectedVehicle?.id) {
      this.router.navigate(['pages/vehicles/view-location'], {
        queryParams: { deviceId: this.selectedVehicle?.device?.name },
      });
    }
  }
  async gotoViewGpsData(vehicle: any) {
    this.selectedVehicle = vehicle;
    if (this.selectedVehicle?.device?.name) {
      this.router.navigate(['pages/gps/list'], {
        queryParams: { device: this.selectedVehicle?.device?.name },
      });
    }
  }
  async gotoEditVehicle(vehicle: any) {
    this.router.navigate(['pages/vehicles/edit-generalinfo'], {
      queryParams: { id: vehicle.id },
    });
  }
  async gotoDeleteVehicle(vehicle: any) {
    this.selectedVehicle = vehicle;
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '360px',
      data: {
        title: `Confirm Delete`,
        titleIcon: 'help_outline',
        message: `Are you sure you want to delete vehicle: ${this.selectedVehicle?.vehicleName}?`,
        confirmText: 'Delete',
        cancelText: 'cancel',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.isLoading = true;
        this.vehicleService
          .deleteVehicle(this.selectedVehicle?.id as number)
          .subscribe({
            next: (res) => {
              if (!res.success) {
                this.snackbarService.showMessage(
                  'error',
                  'Failure',
                  res.message
                );
              }
              return this.snackbarService.showMessage('success', res.message);
            },
            error: (err) => {
              this.snackbarService.showMessage('error', 'Failure', err.message);
            },
            complete: () => {
              this.isLoading = false;
            },
          });
      }
    });
  }
  async gotoUpdateExpiry(vehicle: any) {
    this.selectedVehicle = vehicle;
    if (this.selectedVehicle?.id) {
      this.router.navigate(['pages/vehicles/edit-renewal'], {
        queryParams: { id: this.selectedVehicle?.id },
      });
    }
  }

  async goBack() {
    await this.location.back();
  }
  async downloadExcel() {
    this.generateQueryOptions();
    this.isLoading = true;
    this.vehicleService.downloadVehicleData(this.queryOptions).subscribe({
      next: (blob) => {
        this.isLoading = false;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'vehicles.xlsx';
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
  async downloadExcelTemplate() {
    this.isLoading = true;
    this.vehicleService.downloadVehicleDataTemplate().subscribe({
      next: (blob) => {
        this.isLoading = false;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Vehicle_Template.xlsx';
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
  async openImportDialog() {
    const dialogRef = this.dialog.open(VehicleImportDialogComponent, {
      width: '500px',
      disableClose: true,
      data: { entityType: null },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log('File import completed.');
      }
    });
  }
}
