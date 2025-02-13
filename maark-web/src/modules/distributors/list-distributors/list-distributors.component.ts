import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { CustomersApiService, DistributorsApiService, } from '@bugz-mono/shared-services';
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
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { SearchCustomerModel } from '../../../models/search/search-customer.model';
import { Tblvehicle } from '@bugz-mono/shared-database';
import { SearchDistributorModel } from 'maark-web/src/models/search/search-distributor.model';

@Component({
  selector: 'app-list-distributors',
  templateUrl: './list-distributors.component.html',
  styleUrl: './list-distributors.component.scss'
})
export class ListDistributorsComponent extends BaseEntityListComponent<any> implements OnInit  {
  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  showDetails = true;
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchDistributorModel= new SearchDistributorModel();
  filterDescription='';
  queryOptions : QueryRequestDto={};
  // selectedVehicle?: any;
  deviceDetails:any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
    private readonly distributorService: DistributorsApiService,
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
    this.showContent= this.hasPermission('APP-INFO.LISTING');
    this.addFlag= this.hasPermission('APP-INFO.CREATE');
    this.editFlag= this.hasPermission('APP-INFO.UPDATE');
    this.deleteFlag= this.hasPermission('APP-INFO.DELETE');
    
    this.showContent=true;
    this.displayedColumns=['id','profileName','email','phone','country','distributorDevices.length','lastLogin','action'];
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
  getVehicleTypeIcon(type:string): string{
    return this.commonServie.getVehicleTypeIcon(type);
  }

  
  async onFilterChangeTriggered(updateFilter:SearchDistributorModel){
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
  
  async generateQueryOptions(){
    if(!this.filter){
      return;
    }
    let searchNameJson='';
    let searchEmailJson='';
    let searchPhoneJson='';
    let searchCountryJson='';
    const searchRoleJson=`{"field":"roles.id","operator":"eq","value":"16","combine":"and"}`;

    if(this.filter.profileName && this.filter.profileName.length>0){
      searchNameJson =`{"field":"profileName","operator":"like","value":"${this.filter.profileName}","combine":"${this.commonServie.combineAndOr(this.filter.andProfileName)}"}`;
    }
    if(this.filter.email && this.filter.email.length>0){
      searchEmailJson =`{"field":"email","operator":"like","value":"${this.filter.email}","combine":"${this.commonServie.combineAndOr(this.filter.andEmail)}"}`;
    }
    if(this.filter.phone && this.filter.phone.length>0){
      searchPhoneJson =`{"field":"phone","operator":"like","value":"${this.filter.phone}","combine":"${this.commonServie.combineAndOr(this.filter.andPhone)}"}`;
    }
    if(this.filter.country && this.filter.country.length>0){
      searchCountryJson =`{"field":"country","operator":"in","value":"${this.filter.country}","combine":"${this.commonServie.combineAndOr(this.filter.andCountry)}"}`;
    }

    this.queryOptions.filtersJson =`[${this.commonServie.concatJsonStrings(searchRoleJson,searchNameJson, searchEmailJson,searchPhoneJson,searchCountryJson)}]`;

    this.queryOptions.sortJson ='[{"field":"createdDate","order":"DESC"}]';
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    
  }
  async loadData() {
    await this.generateQueryOptions();
    this.isLoading = true;
    this.distributorService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        console.log('distributors response:',res);
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        console.log('distributors:',res);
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
    this.snackbarService.showMessage('success',`${res.data?.resultCount} found`,"Successfully Fetched Distributors");
    this.entities = res.data?.result?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
    if(res.data?.resultCount>0){
      // this.selectedVehicle= res.data?.result[0];
    }
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
  }
  onRowDoubleClick(vehicle:any): void {
    // this.selectedVehicle= vehicle;
  }
  onRowClick(vehicle:any): void {
    // this.selectedVehicle= vehicle;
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
 
}
