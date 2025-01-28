import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { GpsDataApiService, GPSDevicesApiService, } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE } from '../../../shared/common.enum';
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
import { SearchGpsDataModel } from 'maark-web/src/models/search/search-gps-data.model';

@Component({
  selector: 'app-list-gpsdata',
  templateUrl: './list-gpsData.component.html',
  styleUrl: './list-gpsData.component.scss'
})
export class ListGpsDataComponent extends BaseEntityListComponent<any> implements OnInit  {
  isLoading= false; 
  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchGpsDataModel= new SearchGpsDataModel();
  filterDescription:string[]=[];
  queryOptions : QueryRequestDto={};

  deviceDetails:any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
    private router: Router,
    private route: ActivatedRoute,
    private gpsDataService: GpsDataApiService,
    private accountService: AccountsService,
    private snackbarService : SnackbarService,
    private dialogService: SharedDialogService,
    private dialog: MatDialog
  ){
    super(breakpointObserver);
  }
  override ngOnInit(): void {
    super.ngOnInit();
    this.showContent=true;
    this.displayedColumns=['id','datetime','latitude','speed','engine','odoMeter','ad1','ad2','status','isRelayToStopTheCar','isWiringForAntiTamper','isSOS'];
    this.loadData();
    this.accountService.permissionsStream.subscribe(res=>{
      if(res){
        this.showContent=this.addFlag=this.editFlag=this.viewFlag= this.deleteFlag= true;
      }
    });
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

  transformDirection(direction: string | undefined): string {
    return direction ? direction.replace('-', '').toLowerCase() : '';
  }

  onRowDoubleClick(id: number): void {
    this.onActionClick(ACTION_MODE.EDIT,id)
  }
  getStatusTooltip(element: any): string {
    return `Status:${element.status}        Remarks:${element.remark}`;
    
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

  
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch(col){
        case "device:": this.filter.deviceId=""; break;
        case "date:": this.filter.startDate=null;this.filter.endDate=null; break;
        default: return;
      }
      this.paginator.firstPage();
      this.setPagination(1,this.pageSize);
      this.loadData();
    }
  }

  async generateDescription(){
    this.filterDescription=[];
    if(this.filter.deviceId && this.filter.deviceId.length>0 ){
      this.filterDescription.push(`device: '${this.filter?.deviceId}'`);
    }
    if(this.filter.startDate && this.filter.endDate){
      const startDate = new Intl.DateTimeFormat('en-CA', {year: 'numeric',month: '2-digit',day: '2-digit' }).format(this.filter.startDate);
      const endDate = new Intl.DateTimeFormat('en-CA', {year: 'numeric',month: '2-digit',day: '2-digit' }).format(this.filter.endDate);
      this.filterDescription.push(`date: '${startDate}'-'${endDate}'`);
    }
    return; 
  }
  async generateQueryOptions(){
    if(!this.filter){
      return;
    }
    let searchDeviceJson='';
    let searchStartDateJson='';
    let searchEndDateJson='';
    if(this.filter.deviceId && this.filter.deviceId.length>0){
      searchDeviceJson =`{"field":"deviceId","operator":"eq","value":"${this.filter.deviceId}","combine":"${this.commonServie.combineAndOr(this.filter.anddeviceId)}"}`;
    }
    if(this.filter.startDate){
      const startDate = new Intl.DateTimeFormat('en-CA', {year: 'numeric',month: '2-digit',day: '2-digit' }).format(this.filter.startDate);
      console.log('formatted date:', startDate);
      searchStartDateJson =`{"field":"datetime","operator":"gte","value":"${startDate}","combine":"and"}`;
    }
    if(this.filter.endDate){
      const endDate = new Intl.DateTimeFormat('en-CA', {year: 'numeric',month: '2-digit',day: '2-digit' }).format(this.filter.endDate);
      console.log('formatted date:', endDate);
      searchEndDateJson =`{"field":"datetime","operator":"lte","value":"${endDate}","combine":"and"}`;
    }
    this.queryOptions.filtersJson =`[${this.commonServie.concatJsonStrings(searchDeviceJson, searchStartDateJson, searchEndDateJson,)}]`;
    this.queryOptions.sortJson ='[{"field":"datetime","order":"DESC"}]';
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    
  }


  async loadData() {
    await this.generateQueryOptions();
    await this.generateDescription();
    this.isLoading = true;
    this.gpsDataService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        console.log('devices response:',res);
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
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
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
  toggleDetails(id: any): void {
    this.deviceDetails = { id: id, name:"sachin", lastName:"Patwardhan"};
  }
 
}
