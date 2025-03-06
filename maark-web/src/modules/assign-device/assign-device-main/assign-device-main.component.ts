import { ChangeDetectionStrategy, ChangeDetectorRef, Component,  OnInit,  ViewChild, } from '@angular/core';
import { AssignDeviceApiService, GPSDevicesApiService, UsersApiService, } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, ASSIGN_DEVICE_TYPE, DISPLAY_MODE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { AssignDeviceDto, DeviceInfoDto, QueryRequestDto, SelectItemDto, } from '@bugz-mono/shared-dtos';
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
  styleUrl: './assign-device-main.component.scss',
  changeDetection: ChangeDetectionStrategy.Default,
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
    private readonly assignService: AssignDeviceApiService,
    private readonly commonServie: CommonService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly usersService: UsersApiService,
    accountService: AccountsService,
    private snackbarService : SnackbarService,
    private dialogService: SharedDialogService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
  ){
    super(breakpointObserver, accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();
    this.route.url.subscribe(urlSegments => {
      const lastSegment = urlSegments[urlSegments.length - 1]?.path;
      this.configureOnInit(lastSegment);
      this.loadData();
    });
  }
  configureOnInit(segment: string): void {
    const titles: { [key: string]: string } = {
      agent: 'Assign Devices to Agent',
      licence: 'Assign Devices to Licence',
      retailer: 'Assign Devices to Retailer',
      distributor: 'Assign Devices to Distributor',
      agent_retailer: 'Assign Devices to Retailers',
    };
    this.headerTitle = titles[segment] || 'Assign Devices';
    switch(segment){
      case 'agent': 
        this.showContent= this.hasPermission('ASSIGN-DEVICE.LISTING');
        this.displayedColumns=['id','deviceInfo','simDetail.serialNum','appName','country.country','createdDate','salesAgent','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.AGENT; 
        this.setSalesAgentsAsEntitySource();
        break;
      case 'retailer': 
        this.displayedColumns=['id','deviceInfo','simDetail.serialNum','appName','country.country','createdDate','retailer','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.RETAILER; break;
      case 'distributor': 
        console.log('distributor listing permission:',this.hasPermission('ASSIGN-DISTRIBUTOR.LISTING'));
        this.showContent= this.hasPermission('ASSIGN-DISTRIBUTOR.LISTING');
        console.log('distributor listing permission:',this.showContent);
        this.displayedColumns=['id','deviceInfo','simDetail.serialNum','appName','country.country','createdDate','distributor','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.DISTRIBUTOR; 
        this.setDistributorsAsEntitySource();
        break;
      case 'agent_retailer': 
        console.log('agent retailer listing permission:',this.hasPermission('ASSIGN-ANGENT-RETAILER.LISTING'));
        this.showContent= this.hasPermission('ASSIGN-ANGENT-RETAILER.LISTING');
        console.log('agent retailer listing permission:', this.showContent);
        this.displayedColumns=['id','deviceInfo','agent-1','agent-2','appName','createdDate','agent-retailer','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.AGENT_RETAILER; 
        this.setAgentRetailersAsEntitySource();
        break;  
      case 'licence': 
        this.displayedColumns=['id','deviceInfo','simDetail.serialNum','appName','country.country','createdDate','licence','select'];
        this.entityType= ASSIGN_DEVICE_TYPE.LICENCE; break;
    }
    this.isLoading=false;
    // this.cdr.detectChanges();

  }

  //#region POPULATE ENTITY DATASOURCE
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
    setDistributorsAsEntitySource(){
      this.usersService.getAllDistributors().subscribe({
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
    setAgentRetailersAsEntitySource(){
      this.usersService.getAllAgentRetailers().subscribe({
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
  //#endregion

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

  isAllSelected() {
    return this.selection.selected.length === this.entities.length;
  }
  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.entities.forEach(row => this.selection.select(row));
    }
  }
  toggleRow(row: any) {
    this.selection.toggle(row);
    console.log('Selected Devices:', this.selection.selected);
  }
  logSelectedRows() {
    console.log('Selected Users:', this.selection.selected);
  }
  getSelectedDevices(){
    return this.selection.selected.map(device => device.deviceId).join(', ');
  }
  isValid(): boolean {
    const cntDevices = this.selection.selected && this.selection.selected.length > 0 ? this.selection.selected.length : 0;
    if(cntDevices>0){
      if(this.selectedEntityID){
        return true;
      }
      return false;
    }
    return false;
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
    let searchTypeJson='';
    let searchDeviceJson='';
    let searchImeiJson='';
    let searchTelCompanyJson='';
    
    let searchAppJson =`{"field":"idApp","operator":"eq","value":"${this.accountService.getAppId()}","combine":"and"}`;

    if(this.filter.assignStatus && this.filter.assignStatus.length>0){
      searchEntityStatus = this.getEntityFilterExpression(this.filter.assignStatus, this.entityType);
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
    if(entityType=== ASSIGN_DEVICE_TYPE.DISTRIBUTOR){
      switch(status){
        case 'assigned': 
        return `{ "field": "agentRetailerDistributor.idDistributor", "operator": "isnotnull", "combine": "and" }`; 
        break;
        case 'unassigned': 
        return `{ "field": "agentRetailerDistributor.idDistributor", "operator": "isnull", "combine": "and" }`; 
        break;
      }
    }
    if(entityType=== ASSIGN_DEVICE_TYPE.AGENT_RETAILER){
      switch(status){
        case 'assigned': 
        return `{ "field": "agentRetailerDistributor.retailerId", "operator": "isnotnull", "combine": "and" }`; 
        break;
        case 'unassigned': 
        return `{ "field": "agentRetailerDistributor.retailerId", "operator": "isnull", "combine": "and" }`; 
        break;
      }
    }
    return '';
  }
  async loadData() {
    if(!this.showContent) return;
    await this.generateQueryOptions();
    await this.generateDescription();
    this.isLoading = true;
    this.devicesService.getAllWithAgentRetailerDistributor(this.queryOptions).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        console.log('devices response:', res);
        return this.reapplyDataSource(res);
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
        this.isLoading=false;
      },
      complete: () => {
       this.isLoading=false;
      //  this.cdr.detectChanges();
      }
    });
  }
  reapplyDataSource(res: any): void {
    this.entities = res.data?.result?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
  }

  async assignDevices(){
    try {
      this.isLoading=true;
      const dto : AssignDeviceDto ={deviceIds: this.getSelectedDevices(), entityId : this.selectedEntityID };
      switch(this.entityType){
        case ASSIGN_DEVICE_TYPE.AGENT:
          this.assignService.AssignDevicesToSalesAgent(dto).subscribe({
            next: (res) => {
              if (!res.success) {
                this.snackbarService.showMessage('error',"Failure",res.message);
              }
              if (res.success) {
                this.snackbarService.showMessage('success',"Success",res.message);
                this.selection.clear();
                this.loadData();
              }
              
            },
            error: (err) => {
              this.snackbarService.showMessage('error',"Failure",err.message);
              this.isLoading=false;
            },
            complete: () => {
             this.isLoading=false;
            }
          });
          break;
        case ASSIGN_DEVICE_TYPE.DISTRIBUTOR:
          this.assignService.AssignDevicesToDistributor(dto).subscribe({
              next: (res) => {
                if (!res.success) {
                  this.snackbarService.showMessage('error',"Failure",res.message);
                }
                if (res.success) {
                  this.snackbarService.showMessage('success',"Success",res.message);
                  this.selection.clear();
                  this.loadData();
                }
                
              },
              error: (err) => {
                this.snackbarService.showMessage('error',"Failure",err.message);
                this.isLoading=false;
              },
              complete: () => {
               this.isLoading=false;
              }
          });
          break;  
        case ASSIGN_DEVICE_TYPE.AGENT_RETAILER:
            this.assignService.AssignDevicesToAgentRetailer(dto).subscribe({
                next: (res) => {
                  if (!res.success) {
                    this.snackbarService.showMessage('error',"Failure",res.message);
                  }
                  if (res.success) {
                    this.snackbarService.showMessage('success',"Success",res.message);
                    this.selection.clear();
                    this.loadData();
                  }
                },
                error: (err) => {
                  this.snackbarService.showMessage('error',"Failure",err.message);
                  this.isLoading=false;
                },
                complete: () => {
                 this.isLoading=false;
                }
            });
            break;  
      }
    } catch (error) {
      console.log(error);
    }
  }
  
  // #region DOWNLOAD GRID DATA INTO EXCEL
    async downloadExcel() {
      switch(this.entityType){
        case ASSIGN_DEVICE_TYPE.AGENT:
          await this.downloadAssignedDevicesToSalesAgent();
          break;
        case ASSIGN_DEVICE_TYPE.DISTRIBUTOR:
          await this.downloadAssignedDevicesToDistributor();
          break;
        case ASSIGN_DEVICE_TYPE.AGENT_RETAILER:
          await this.downloadAssignedDevicesToAgentRetailer();
          break;
      }
    }
    async downloadAssignedDevicesToSalesAgent(){
      this.generateQueryOptions();
      this.isLoading = true;
      this.assignService.downloadAssignedDevicesToSalesAgent(this.queryOptions).subscribe({
        next: (blob) => {
          this.isLoading=false;
          // this.cdr.detectChanges();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'AssignedDevicesToSalesAgent.xlsx';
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
    async downloadAssignedDevicesToDistributor(){
      this.generateQueryOptions();
      this.isLoading = true;
      this.assignService.downloadAssignedDevicesToDistributor(this.queryOptions).subscribe({
        next: (blob) => {
          this.isLoading=false;
          // this.cdr.detectChanges();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'AssignedDevicesToDistributor.xlsx';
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
    async downloadAssignedDevicesToAgentRetailer(){
      this.generateQueryOptions();
      this.isLoading = true;
      this.assignService.downloadAssignedDevicesToAgentRetailer(this.queryOptions).subscribe({
        next: (blob) => {
          this.isLoading=false;
          // this.cdr.detectChanges();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'AssignedDevicesToAgentRetailers.xlsx';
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
  // #endregion
  
  //#region DOWNLOAD EXCEL TEMPLATE
    async downloadExcelTemplate() {
      switch(this.entityType){
        case ASSIGN_DEVICE_TYPE.AGENT:
          await this.downloadAssignDevicesToSalesAgentTemplate();
          break;
        case ASSIGN_DEVICE_TYPE.DISTRIBUTOR:
          await this.downloadAssignDevicesToDistributorTemplate();
          break;
        case ASSIGN_DEVICE_TYPE.AGENT_RETAILER:
          await this.downloadAssignDevicesToAgentRetailerTemplate();
          break;
      }
    }
    async downloadAssignDevicesToSalesAgentTemplate(){
      this.generateQueryOptions();
      this.isLoading = true;
      this.assignService.downloadAssignDevicesToSalesAgentTemplate().subscribe({
        next: (blob) => {
          this.isLoading=false;
          // this.cdr.detectChanges();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'DevicesSalesAgent_Template.xlsx';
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
    async downloadAssignDevicesToDistributorTemplate(){
      this.generateQueryOptions();
      this.isLoading = true;
      this.assignService.downloadAssignDevicesToDistributorTemplate().subscribe({
        next: (blob) => {
          this.isLoading=false;
          // this.cdr.detectChanges();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'DevicesDistributor_Template.xlsx';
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
    async downloadAssignDevicesToAgentRetailerTemplate(){
      this.generateQueryOptions();
      this.isLoading = true;
      this.assignService.downloadAssignDevicesToAgentRetailerTemplate().subscribe({
        next: (blob) => {
          this.isLoading=false;
          // this.cdr.detectChanges();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'DevicesAgentRetailer_Template.xlsx';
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
  //#endregion


  openImportDialog() {
    const dialogRef = this.dialog.open(AssignDeviceExcelImportDialogComponent, {
      width: '500px',
      disableClose: true,
      data: { entityType: this.entityType  },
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
