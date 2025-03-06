import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { GPSDevicesApiService, } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE, USER_ROLE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { DeviceInfoDto, QueryRequestDto, } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { MatSidenav } from '@angular/material/sidenav';
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { MatDialog } from '@angular/material/dialog';
import { ExcelImportDialogComponent } from '../excel-import-dialog/excel-import-dialog';
@Component({
  selector: 'app-list-devices',
  templateUrl: './list-devices.component.html',
  styleUrl: './list-devices.component.scss'
})
export class ListDevicesComponent extends BaseEntityListComponent<any> implements OnInit  {
  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchDeviceModel= new SearchDeviceModel();
  filterDescription:string[]=[];
  queryOptions : QueryRequestDto={};

  deviceDetails:any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonService: CommonService,
    private readonly devicesService: GPSDevicesApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService : SnackbarService,
    private dialogService: SharedDialogService,
    private dialog: MatDialog
  ){
    super(breakpointObserver,accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();
    this.showContent= this.hasPermission('TRACKERS.LISTING');
    this.addFlag= this.hasPermission('TRACKERS.CREATE');
    this.editFlag= this.hasPermission('TRACKERS.UPDATE');
    this.deleteFlag= this.hasPermission('TRACKERS.DELETE');
    
    this.displayedColumns=['id','deviceInfo','simInfo','vehicleInfo','licence','contacts','created','action'];
    this.loadData();
  }
  protected override onBreakpointChange(): void {
    if (this.isSmallScreen) {
      this.setDisplayMode(DISPLAY_MODE.CARD_VIEW);
    } 
    else
    {
      this.setDisplayMode(DISPLAY_MODE.LIST_VIEW);
      
    }
  }
  onRowDoubleClick(id: number): void {
    this.onActionClick(ACTION_MODE.EDIT,id)
  }

  getStatusTooltip(element?: any): string {
    let str='';
    if(element && element.status){
      str+=`Vehicle Status:${element.status} `;
    }
    if(element && element.remark){
      str+=`Remark:${element.remark}`;
    }
    return str;
  }
  getVehicleTypeIcon(type:string): string{
    return this.commonService.getVehicleTypeIcon(type);
  }
  getIsOnlineIcon(type:any): string{
    switch(type){
      case 0: return 'cancel'; break;
      case 1: return 'check_circle'; break;
    }
    return 'error';
  }
  async onFilterChangeTriggered(updateFilter:SearchDeviceModel){
    if(updateFilter.close){
      this.panel?.toggle();
    }
    this.filter= updateFilter;
    this.paginator.firstPage();
    this.setPagination(1,this.pageSize);
    this.loadData();
  }
  
  async generateDescription(){
    this.filterDescription=[];
    if(this.filter.deviceId && this.filter.deviceId.length>0 ){
      this.filterDescription.push(`device: '${this.filter?.deviceId}'`);
    }
    if(this.filter.IMEI && this.filter.IMEI.length>0){
      this.filterDescription.push(`imei: '${this.filter?.IMEI}'`);
    }
    if(this.filter?.deviceType && this.filter.deviceType.length>0){
      this.filterDescription.push(`type: '${this.filter?.deviceType}'`);
    }
    if(this.filter?.deviceStatus && this.filter.deviceStatus.length>0){
      this.filterDescription.push(`status: '${this.filter?.deviceStatus}'`);
    }
    if(this.filter?.telCompany && this.filter.telCompany.length>0){
      this.filterDescription.push(`telCompany: '${this.filter?.telCompanyNames}'`);
    }
    if(this.filter?.country && this.filter.country.length>0){
      this.filterDescription.push(`country: '${this.filter?.countryNames}'`);
    }
    return; 
  }
  
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch(col){
        case "device:": this.filter.deviceId=""; break;
        case "imei:": this.filter.IMEI=""; break;
        case "type:": this.filter.deviceType=""; break;
        case "status:": this.filter.deviceStatus=""; break;
        case "telCompany:": this.filter.telCompany=[]; break;
        case "country:": this.filter.country=[]; break;
        default: return;
      }
      this.paginator.firstPage();
      this.setPagination(1,this.pageSize);
      this.loadData();
    }
  }

  async generateQueryOptions(){
    if(!this.filter){
      return;
    }
    let searchDeviceJson='';
    let searchImeiJson='';
    let searchTypeJson='';
    let searchStatusJson='';
    let searchTelCompanyJson='';
    let searchCountryJson='';
    let searchAppJson ='';
    if(this.accountService.getRoleName()!==USER_ROLE.SUPER_ADMIN){
          searchAppJson =`{"field":"idApp","operator":"in","value":"${this.accountService.getAppId()}","combine":"and"}`;
      }
      if(this.filter.app && this.filter.app.length>0){
        searchAppJson =`{"field":"idApp","operator":"in","value":"${this.filter.app}","combine":"${this.commonService.combineAndOr(this.filter.andApp)}"}`;
      }

    if(this.filter.deviceId && this.filter.deviceId.length>0){
      searchDeviceJson =`{"field":"deviceId","operator":"like","value":"${this.filter.deviceId}","combine":"${this.commonService.combineAndOr(this.filter.anddeviceId)}"}`;
    }
    if(this.filter.IMEI && this.filter.IMEI.length>0){
      searchImeiJson =`{"field":"imei","operator":"like","value":"${this.filter.IMEI}","combine":"${this.commonService.combineAndOr(this.filter.andIMEI)}"}`;
    }
    if(this.filter.deviceType && this.filter.deviceType.length>0){
      searchTypeJson =`{"field":"Type","operator":"in","value":"${this.filter.deviceType}","combine":"${this.commonService.combineAndOr(this.filter.andDeviceType)}"}`;
    }
    if(this.filter.deviceStatus && this.filter.deviceStatus.length>0){
      searchStatusJson =`{"field":"status","operator":"in","value":"${this.filter.deviceStatus}","combine":"${this.commonService.combineAndOr(this.filter.andDeviceStatus)}"}`;
    }
    if(this.filter.telCompany && this.filter.telCompany.length>0){
      searchTelCompanyJson =`{"field":"telCoId","operator":"in","value":"${this.filter.telCompany}","combine":"${this.commonService.combineAndOr(this.filter.andTelCompany)}"}`;
    }
    if(this.filter.country && this.filter.country.length>0){
      searchCountryJson =`{"field":"countryId","operator":"in","value":"${this.filter.country}","combine":"${this.commonService.combineAndOr(this.filter.andCountry)}"}`;
    }
    this.queryOptions.filtersJson =`[${this.commonService.concatJsonStrings(searchAppJson,searchDeviceJson, searchImeiJson,searchTypeJson,searchStatusJson, searchTelCompanyJson,searchCountryJson)}]`;

    // this.queryOptions.sortJson ='[{"field":"tblgpsdevice.createdDate","order":"DESC"}]';
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
  }
  async loadData() {
    await this.generateQueryOptions();
    await this.generateDescription();
    this.isLoading = true;
    this.devicesService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        return this.reapplyDataSource(res);
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
        this.isLoading=false;
      },
      complete: () => {
       this.isLoading=false;
      }
    });
  }
  reapplyDataSource(res: any): void {
    this.snackbarService.showMessage('success',`${res.data?.resultCount} found`,"Successfully Fetched Devices");
    this.entities = res.data?.result?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
    console.log('datasource: ', this.entities);
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
  }

  downloadExcel() {
    this.generateQueryOptions();
    this.isLoading = true;
    this.devicesService.downloadExcel(this.queryOptions).subscribe({
      next: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gpsDevices.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
        this.isLoading=false;
      },
      complete: () => {
       this.isLoading=false;
      }  
    });
  }
  openImportDialog() {
    const dialogRef = this.dialog.open(ExcelImportDialogComponent, {
      width: '500px',
      disableClose: true,
    });
  
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log('File import completed.');
      }
    });
  }
  onActionClick(mode:ACTION_MODE, id?:number){
    switch(mode){
      case ACTION_MODE.ADD: 
      this.router.navigate([`../${mode}`], { relativeTo: this.route }); 
      break;
      case ACTION_MODE.EDIT: 
      this.router.navigate(['pages/devices/edit'], { queryParams: { id : id} });
      break;
      case ACTION_MODE.VIEW: this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.DELETE: break;
    }
  }
  toggleDetails(id: any): void {
    this.deviceDetails = { id: id, name:"sachin", lastName:"Patwardhan"};
  }
 
}
