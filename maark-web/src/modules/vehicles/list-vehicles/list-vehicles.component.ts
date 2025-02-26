import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { VehiclesApiService, } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE, USER_ROLE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto, VehicleInfoDto, } from '@bugz-mono/shared-dtos';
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
export class ListVehiclesComponent extends BaseEntityListComponent<VehicleInfoDto[]> implements OnInit  {
  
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

  @ViewChild('mapContainer', { static: false }) mapContainer!: any;
  map!: google.maps.Map;
  polyline!: google.maps.Polyline;

  constructor(
    breakpointObserver: BreakpointObserver,
    private location: Location,
    private readonly commonService: CommonService,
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
    this.displayedColumns=['id','user','vehicle','device','sim','activationDate','renewaldate','handshakDatetime','action'];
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
    if(this.filter?.app && this.filter.app.length>0){
      this.filterDescription.push(`app: '${this.filter?.appNames}'`);
    }
    if(this.filter?.vehicleGroup && this.filter.vehicleGroup.length>0){
      this.filterDescription.push(`group: '${this.filter?.vehicleGroups}'`);
    }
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
    if(this.filter.startDate && this.filter.endDate){
      const startDate = new Intl.DateTimeFormat('en-CA', {year: 'numeric',month: '2-digit',day: '2-digit' }).format(this.filter.startDate);
      const endDate = new Intl.DateTimeFormat('en-CA', {year: 'numeric',month: '2-digit',day: '2-digit' }).format(this.filter.endDate);
      this.filterDescription.push(`exp.date: '${startDate}'-'${endDate}'`);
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
        case "exp.date:": this.filter.startDate=null;this.filter.endDate=null; break;
        case "group:": this.filter.vehicleGroup=[]; break;
        case "app:": this.filter.app=[]; break;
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
    let searchAppJson='';
    let searchVehicleStateJson='';
    let searchStartDateJson='';
    let searchEndDateJson='';
    let searchEmailJson='';
    let searchVehicleJson='';
    let searchDeviceTypeJson='';
    let searchVehicleTypeJson='';
    let searchVehicleGroupJson='';
    if(this.accountService.getRoleName()!==USER_ROLE.SUPER_ADMIN){
      searchAppJson =`{"field":"idApp","operator":"in","value":"${this.accountService.getAppId()}","combine":"and"}`;
    }
    if(this.filter.app && this.filter.app.length>0){
      searchAppJson =`{"field":"idApp","operator":"in","value":"${this.filter.app}","combine":"${this.commonService.combineAndOr(this.filter.andApp)}"}`;
    }
    if(this.filter.startDate){
      const startDate = new Intl.DateTimeFormat('en-CA', {year: 'numeric',month: '2-digit',day: '2-digit' }).format(this.filter.startDate);
      console.log('formatted date:', startDate);
      searchStartDateJson =`{"field":"renewaldate","operator":"gte","value":"${startDate}","combine":"and"}`;
    }
    if(this.filter.endDate){
      const endDate = new Intl.DateTimeFormat('en-CA', {year: 'numeric',month: '2-digit',day: '2-digit' }).format(this.filter.endDate);
      console.log('formatted date:', endDate);
      searchEndDateJson =`{"field":"renewaldate","operator":"lte","value":"${endDate}","combine":"and"}`;
    }

    if(this.filter.vehicleState && this.filter.vehicleState.length>0){
      if(this.filter.vehicleState==='online'){
        searchVehicleStateJson=`{"field":"IsOnline","operator":"eq","value":"1","combine":"${this.commonService.combineAndOr(this.filter.andVehicleState)}"}`;
      }
      if(this.filter.vehicleState==='offline'){
        searchVehicleStateJson=`{"field":"IsOnline","operator":"eq","value":"0","combine":"${this.commonService.combineAndOr(this.filter.andVehicleState)}"}`;
      }
      
    }
    if(this.filter.email && this.filter.email.length>0){
      searchEmailJson =`{"field":"user.email","operator":"like","value":"${this.filter.email}","combine":"${this.commonService.combineAndOr(this.filter.anddEmail)}"}`;
    }
    if(this.filter.VehicleNo && this.filter.VehicleNo.length>0){
      searchVehicleJson =`{"field":"name","operator":"like","value":"${this.filter.VehicleNo}","combine":"${this.commonService.combineAndOr(this.filter.andVehicleNo)}"}`;
    }
    if(this.filter.deviceType && this.filter.deviceType.length>0){
      searchDeviceTypeJson =`{"field":"deviceType","operator":"in","value":"${this.filter.deviceType}","combine":"${this.commonService.combineAndOr(this.filter.andDeviceType)}"}`;
    }
    if(this.filter.vehicleType && this.filter.vehicleType.length>0){
      searchVehicleTypeJson =`{"field":"vehicleType.type","operator":"in","value":"${this.filter.vehicleType}","combine":"${this.commonService.combineAndOr(this.filter.andVehicleType)}"}`;
    }
    if(this.filter.vehicleGroup && this.filter.vehicleGroup.length>0){
      searchVehicleGroupJson =`{"field":"idGroup","operator":"in","value":"${this.filter.vehicleGroup}","combine":"${this.commonService.combineAndOr(this.filter.andVehicleGroup)}"}`;
    }
    this.queryOptions.filtersJson =`[${this.commonService.concatJsonStrings(
      searchAppJson,
      searchEmailJson, 
      searchVehicleJson,
      searchDeviceTypeJson,
      searchVehicleTypeJson,
      searchVehicleStateJson,
      searchStartDateJson, 
      searchEndDateJson,
      searchVehicleGroupJson)}]`;

    this.queryOptions.sortJson ='[{"field":"createdDate","order":"DESC"}]';
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    console.log('query options: ', this.queryOptions);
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
        console.log('vehicle repsonse:', res);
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
  }

  //#region MAP FOR CURRENT LOCATIONS DISPLAY
    ngAfterViewInit(): void {
      this.loadMap();
    }
    waypoints? :{lat:any, lng:any}[]=[];
    loadMap(): void {
      if (!this.mapContainer?.nativeElement) {
        return;
      }
      if(!this.waypoints) return;
      
      this.map = new google.maps.Map(this.mapContainer.nativeElement, {
        center: this.commonService.getCenter(this.waypoints),
        zoom: 15,
      });
      this.drawRoute();
      this.fitBoundsToMarkers();
    }
    drawRoute(): void {
      if(!this.waypoints) return;
      if (this.waypoints.length < 2) return;
      const cnt=this.waypoints.length-1;

      this.polyline = new google.maps.Polyline({
        path: this.waypoints,
        geodesic: true,
        strokeColor: 'blue', // Route color
        strokeOpacity: 1.0,
        strokeWeight: 4,
      });
      this.polyline.setMap(this.map);
      
      new google.maps.Marker({
        position: { lat: this.waypoints[0].lat, lng: this.waypoints[0].lng },
        map: this.map,
        title: 'Start Point',
        icon: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
      });
      new google.maps.Marker({
        position: { lat: this.waypoints[cnt].lat, lng: this.waypoints[cnt].lng },
        map: this.map,
        title: 'End Point',
        icon: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
      });
    }
    fitBoundsToMarkers(): void {
      if(!this.waypoints) return;
      if (this.waypoints.length === 0) return;
      const bounds = new google.maps.LatLngBounds();
      this.waypoints.forEach(location => {
        bounds.extend(new google.maps.LatLng(location.lat, location.lng));
      });
      this.map.fitBounds(bounds);
    }
  //#endregion

  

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
  async onAddVehicleClick(){
    this.router.navigate(['pages/vehicles/add-generalinfo']);
  }
  async gotoViewDetails(vehicle:any){
  }
  async gotoViewLocation(vehicle:any){
  }
  async gotoViewGpsData(vehicle:any){
  }
  async gotoEditVehicle(vehicle:any){
    this.router.navigate(['pages/vehicles/edit-generalinfo'], { queryParams: { id : vehicle.id} });
    // this.router.navigate([`pages/vehicles/edit-generalinfo?id=${}`]);
  }
  async gotoDeleteVehicle(vehicle:any){
  }
  async goBack() {
    await this.location.back();
  }
  async downloadExcel() {
    this.generateQueryOptions();
    this.isLoading = true;
    this.vehicleService.downloadVehicles(this.queryOptions).subscribe({
      next: (blob) => {
        this.isLoading=false;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'vehicles.xlsx';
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

 
}
