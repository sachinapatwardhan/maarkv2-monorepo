import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { GPSDevicesApiService, UsersApiService, } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, ASSIGN_DEVICE_TYPE, DISPLAY_MODE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { DeviceInfoDto, QueryRequestDto, SelectItemDto, } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { MatSidenav } from '@angular/material/sidenav';
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { MatDialog } from '@angular/material/dialog';
import { AssignDeviceExcelImportDialogComponent } from '../assign-device-import-dialog/assign-device-import-dialog';
import { SelectionModel } from '@angular/cdk/collections';
import { SearchAssignDeviceModel } from '../../../models/search/search-assign-device.model';

@Component({
  selector: 'app-assign-device-main',
  templateUrl: './assign-device-main.component.html',
  styleUrl: './assign-device-main.component.scss'
})

export class AssignDeviceMainComponent extends BaseEntityListComponent<any> implements OnInit  {
  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  ASSIGN_DEVICE_TYPE=ASSIGN_DEVICE_TYPE;

  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchAssignDeviceModel= new SearchAssignDeviceModel();
  filterDescription:string[]=[];
  queryOptions : QueryRequestDto={};

  headerTitle: string = '';
  selection = new SelectionModel<any>(true, []);
  
  entityType: ASSIGN_DEVICE_TYPE = ASSIGN_DEVICE_TYPE.NONE;
  selectedEntityID?:number|null=null;
  sourceEntityItems?: any[]=[];

  deviceDetails:any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private router: Router,
    private route: ActivatedRoute,
    private readonly commonServie: CommonService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly usersService: UsersApiService,
    accountService: AccountsService,
    private snackbarService : SnackbarService,
    private dialogService: SharedDialogService,
    private dialog: MatDialog
  ){
    super(breakpointObserver, accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();
    this.route.url.subscribe(urlSegments => {
      const lastSegment = urlSegments[urlSegments.length - 1]?.path;
      this.setHeaderTitle(lastSegment);
    });
    this.showContent=true;
    
    this.loadData();
    this.accountService.permissionsStream.subscribe(res=>{
      if(res){
        this.showContent=this.addFlag=this.editFlag=this.viewFlag= this.deleteFlag= true;
      }
    });
  }
  setHeaderTitle(segment: string): void {
    const titles: { [key: string]: string } = {
      agent: 'Assign Devices to Agent',
      licence: 'Assign Devices to Licence',
      retailer: 'Assign Devices to Retailer',
      distributor: 'Assign Devices to Distributor'
    };
    this.headerTitle = titles[segment] || 'Assign Devices';
    switch(segment){
      case 'agent': 
        this.displayedColumns=['id','deviceInfo','simDetail.serialNum','appName','country.country','createdDate','salesAgent','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.AGENT; 
        this.setSalesAgentsAsEntitySource();
        break;
      case 'retailer': 
        this.displayedColumns=['id','deviceInfo','simDetail.serialNum','appName','country.country','createdDate','retailer','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.RETAILER; break;
      case 'distributor': 
        this.displayedColumns=['id','deviceInfo','simDetail.serialNum','appName','country.country','createdDate','distributor','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.DISTRIBUTOR; break;
      case 'licence': 
        this.displayedColumns=['id','deviceInfo','simDetail.serialNum','appName','country.country','createdDate','licence','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.LICENCE; break;
    }

  }
  setSalesAgentsAsEntitySource(){
    this.usersService.getAllSalesAgents().subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        this.sourceEntityItems = res.data?.result; 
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
  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    return this.selection.selected.length === this.entities.length;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.entities.forEach(row => this.selection.select(row));
    }
  }

  /** Toggle a single row selection */
  toggleRow(row: any) {
    this.selection.toggle(row);
    console.log('Selected Devices:', this.selection.selected);
  }

  /** Log selected rows */
  logSelectedRows() {
    console.log('Selected Users:', this.selection.selected);
  }
  getSelectedDevices(){
    return this.selection.selected.map(device => device.deviceId).join(', ');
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

  async generateDescription(){
    this.filterDescription=[];
    if(this.filter?.appName && this.filter.appName.length>0){
      this.filterDescription.push(`app: '${this.filter?.appName}'`);
    }
    if(this.filter.deviceId && this.filter.deviceId.length>0 ){
      this.filterDescription.push(`device: '${this.filter?.deviceId}'`);
    }
    if(this.filter.IMEI && this.filter.IMEI.length>0){
      this.filterDescription.push(`imei: '${this.filter?.IMEI}'`);
    }
    if(this.filter?.deviceType && this.filter.deviceType.length>0){
      this.filterDescription.push(`type: '${this.filter?.deviceType}'`);
    }
    if(this.filter?.telCompany && this.filter.telCompany.length>0){
      this.filterDescription.push(`telCompany: '${this.filter?.telCompanyNames}'`);
    }
    return; 
  }
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch(col){
        case "app:": this.filter.appName=""; break;
        case "device:": this.filter.deviceId=""; break;
        case "imei:": this.filter.IMEI=""; break;
        case "type:": this.filter.deviceType=""; break;
        case "telCompany:": this.filter.telCompany=[]; break;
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
    let searchEntityStatus='';
    let searchAppJson='';
    let searchTypeJson='';
    let searchDeviceJson='';
    let searchImeiJson='';
    let searchTelCompanyJson='';
    

    if(this.filter.assignStatus && this.filter.assignStatus.length>0){
      searchEntityStatus = this.getEntityFilterExpression(this.filter.assignStatus, this.entityType);
    }
    if(this.filter.appName && this.filter.appName.length>0){
      searchAppJson =`{"field":"appName","operator":"in","value":"${this.filter.appName}","combine":"${this.commonServie.combineAndOr(this.filter.andAppName)}"}`;
    }
    if(this.filter.deviceId && this.filter.deviceId.length>0){
      searchDeviceJson =`{"field":"deviceId","operator":"like","value":"${this.filter.deviceId}","combine":"${this.commonServie.combineAndOr(this.filter.anddeviceId)}"}`;
    }
    if(this.filter.IMEI && this.filter.IMEI.length>0){
      searchImeiJson =`{"field":"imei","operator":"like","value":"${this.filter.IMEI}","combine":"${this.commonServie.combineAndOr(this.filter.andIMEI)}"}`;
    }
    if(this.filter.deviceType && this.filter.deviceType.length>0){
      searchTypeJson =`{"field":"Type","operator":"in","value":"${this.filter.deviceType}","combine":"${this.commonServie.combineAndOr(this.filter.andDeviceType)}"}`;
    }
    if(this.filter.telCompany && this.filter.telCompany.length>0){
      searchTelCompanyJson =`{"field":"telCoId","operator":"in","value":"${this.filter.telCompany}","combine":"${this.commonServie.combineAndOr(this.filter.andTelCompany)}"}`;
    }
    this.queryOptions.filtersJson =`[${this.commonServie.concatJsonStrings(searchEntityStatus,searchAppJson,searchTypeJson, searchTelCompanyJson,searchDeviceJson, searchImeiJson)}]`;
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    console.log('filter json:', this.queryOptions.filtersJson);
    
  }
  getEntityFilterExpression(status :string, entityType: ASSIGN_DEVICE_TYPE) : string{
    if(entityType=== ASSIGN_DEVICE_TYPE.AGENT){
      switch(status){
        case 'assigned': 
        return `{ "field": "idSalesAgent", "operator": "isnotnull", "combine": "and" }`; 
        break;
        case 'unassigned': 
        return `{ "field": "idSalesAgent", "operator": "isnull", "combine": "and" }`; 
        break;
      }
    }
    return '';
  }
  async loadData() {
    await this.generateQueryOptions();
    await this.generateDescription();
    this.isLoading = true;
    this.devicesService.getAll(this.queryOptions).subscribe({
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
    const dialogRef = this.dialog.open(AssignDeviceExcelImportDialogComponent, {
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
