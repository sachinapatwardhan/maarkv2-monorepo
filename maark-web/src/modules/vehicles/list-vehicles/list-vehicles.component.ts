import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { VehiclesApiService, } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto, } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { MatSidenav } from '@angular/material/sidenav';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { SearchVehicleModel } from '../../../models/search/search-vehicle.model';
import { Tblvehicle } from '@bugz-mono/shared-database';
import { Location } from '@angular/common'

@Component({
  selector: 'app-list-vehicles',
  templateUrl: './list-vehicles.component.html',
  styleUrl: './list-vehicles.component.scss'
})
export class ListVehiclesComponent extends BaseEntityListComponent<any> implements OnInit  {
  
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  showDetails = true;
  filterDescription:string[]=[];
  filter: SearchVehicleModel= new SearchVehicleModel();
  queryOptions : QueryRequestDto={};
  selectedVehicle?: Tblvehicle;
  deviceDetails:any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private location: Location,
    private readonly commonServie: CommonService,
    private readonly vehicleService: VehiclesApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService : SnackbarService,
    private dialogService: SharedDialogService
  ){
    super(breakpointObserver,accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();
    this.route.queryParams.subscribe(params => {
      this.filter.email = params['email'];
    });
    this.showContent= this.hasPermission('VEHICLES.LISTING');
    this.addFlag= this.hasPermission('VEHICLES.CREATE');
    this.editFlag= this.hasPermission('VEHICLES.UPDATE');
    this.deleteFlag= this.hasPermission('VEHICLES.DELETE');

    this.showContent=true;
    this.displayedColumns=['id','user.email','name','device.imei','deviceType','device.activationDate','device.expiryDate','handshakDatetime','action'];
    this.loadData();
    
  }
  protected override onBreakpointChange(): void {
    if (this.isSmallScreen) {
      this.setDisplayMode(DISPLAY_MODE.CARD_VIEW);
    } 
    else
    {
      this.setDisplayMode(DISPLAY_MODE.LIST_VIEW);
      this.loadData();
    }
  }
  openSidenav() {
    this.drawer.open();
  }
  getStatusTooltip(element?: any): string {
    let str='';
    if(element && element.status){
      str+=`Device Status:${element.status} `;
    }
    if(element && element.remark){
      str+=`Remark:${element.remark}`;
    }
    return str;
  }
  getVehicleTypeIcon(type:string): string{
    return this.commonServie.getVehicleTypeIcon(type);
  }
  getIsOnlineIcon(type:any): string{
    switch(type){
      case 0: return 'cancel'; break;
      case 1: return 'check_circle'; break;
    }
    return 'error';
  }
  async onFilterChangeTriggered(updateFilter:SearchVehicleModel){
    if(updateFilter.close){
      this.panel?.toggle();
    }
    this.filter= updateFilter;
    this.paginator.firstPage();
    this.setPagination(1,this.pageSize);
    this.loadData();
  }
  async onDataSaveTriggered(row:any){
    this.paginator.firstPage();
    this.setPagination(1,this.pageSize);
    this.loadData();
  }
  async generateDescription(){
    this.filterDescription=[];
    if(this.filter.VehicleNo && this.filter.VehicleNo.length>0 ){
      this.filterDescription.push(`vehicle: '${this.filter?.VehicleNo}'`);
    }
    if(this.filter.deviceType && this.filter.deviceType.length>0){
      this.filterDescription.push(`device: '${this.filter?.deviceType}'`);
    }
    if(this.filter?.email){
      this.filterDescription.push(`email: '${this.filter?.email}'`);
    }
    if(this.filter?.vehicleType && this.filter.vehicleType.length>0){
      this.filterDescription.push(`type: '${this.filter?.vehicleType}'`);
    }
    return; 
  }
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch(col){
        case "device:": this.filter.deviceType=""; break;
        case "vehicle:": this.filter.VehicleNo=""; break;
        case "type:": this.filter.vehicleType=""; break;
        case "email:": this.filter.email=""; break;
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

    let searchEmailJson='';
    let searchVehicleJson='';
    let searchDeviceTypeJson='';
    let searchVehicleTypeJson='';
    
    let searchAppJson =`{"field":"user.idApp","operator":"in","value":"${this.accountService.getAppId()}","combine":"and"}`;
    if(this.filter.email && this.filter.email.length>0){
      searchEmailJson =`{"field":"user.email","operator":"like","value":"${this.filter.email}","combine":"${this.commonServie.combineAndOr(this.filter.anddEmail)}"}`;
    }
    if(this.filter.VehicleNo && this.filter.VehicleNo.length>0){
      searchVehicleJson =`{"field":"name","operator":"like","value":"${this.filter.VehicleNo}","combine":"${this.commonServie.combineAndOr(this.filter.andVehicleNo)}"}`;
    }
    if(this.filter.deviceType && this.filter.deviceType.length>0){
      searchDeviceTypeJson =`{"field":"deviceType","operator":"in","value":"${this.filter.deviceType}","combine":"${this.commonServie.combineAndOr(this.filter.andDeviceType)}"}`;
    }
    if(this.filter.vehicleType && this.filter.vehicleType.length>0){
      searchVehicleTypeJson =`{"field":"vehicleType.type","operator":"in","value":"${this.filter.vehicleType}","combine":"${this.commonServie.combineAndOr(this.filter.andvehicleType)}"}`;
    }
    
    this.queryOptions.filtersJson =`[${this.commonServie.concatJsonStrings(searchAppJson,searchEmailJson, searchVehicleJson,searchDeviceTypeJson,searchVehicleTypeJson)}]`;

    this.queryOptions.sortJson ='[{"field":"createdDate","order":"DESC"}]';
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    
  }
  async loadData() {
    if(this.showContent===false) return;
    await this.generateQueryOptions();
    await this.generateDescription();
    
    this.isLoading = true;
    this.vehicleService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        return this.reapplyDataSource(res);
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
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
    if(res.data?.resultCount>0){
      this.selectedVehicle= res.data?.result[0];
    }
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
  }
  onRowDoubleClick(vehicle:any): void {
    this.selectedVehicle= vehicle;
  }
  onRowClick(vehicle:any): void {
    this.selectedVehicle= vehicle;
    this.openSidenav();
  }
  downloadExcel() {
    // this.generateQueryOptions();
    // this.vehicleService.downloadExcel(this.queryOptions).subscribe((blob) => {
    //   const url = window.URL.createObjectURL(blob);
    //   const a = document.createElement('a');
    //   a.href = url;
    //   a.download = 'gpsDevices.xlsx';
    //   a.click();
    //   window.URL.revokeObjectURL(url);
    // });
  }
  onActionClick(mode:ACTION_MODE, id?:number){
    switch(mode){
      case ACTION_MODE.ADD: 
      this.router.navigate([`../${mode}`], { relativeTo: this.route }); 
      break;
      case ACTION_MODE.EDIT: 
      this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); 
      break;
      case ACTION_MODE.VIEW: this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.DELETE: break;
    }
  }
  toggleDrawer(status: boolean): void {
      this.showDetails=status;
      this.drawer.toggle();
  }
  async gpBack() {
    await this.location.back();
  }
 
}
