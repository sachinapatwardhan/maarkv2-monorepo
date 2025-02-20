import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { AppInfoApiService, CustomersApiService, UsersApiService, } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE, USER_ROLE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto, } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
import { MatSidenav } from '@angular/material/sidenav';
import { SearchCustomerModel } from '../../../models/search/search-customer.model';
import { MatDialog } from '@angular/material/dialog';
import { ManagePasswordDialogComponent } from '../../../shared/manage-password-dialog/manage-password-dialog.component';
import { ConfirmationDialogComponent } from '../../../shared/confirmation-dialog/confirmation-dialog';
import { title } from 'process';


@Component({
  selector: 'app-list-customers',
  templateUrl: './list-customers.component.html',
  styleUrl: './list-customers.component.scss'
})
export class ListCustomersComponent extends BaseEntityListComponent<any> implements OnInit  {

  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  showDetails = true;
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchCustomerModel= new SearchCustomerModel();
  filterDescription:string[]=[];
  queryOptions : QueryRequestDto={};
  selectedCustomer?: any;
  deviceDetails:any;
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonService: CommonService,
    private readonly customerService: CustomersApiService,
    private readonly appInfoService: AppInfoApiService,
    private readonly userService: UsersApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService : SnackbarService,
    private dialog: MatDialog
  ){
    super(breakpointObserver,accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();

    this.showContent= this.hasPermission('CUSTOMERS.LISTING');
    this.addFlag= this.hasPermission('CUSTOMERS.CREATE');
    this.editFlag= this.hasPermission('CUSTOMERS.UPDATE');
    this.deleteFlag= this.hasPermission('CUSTOMERS.DELETE');

    this.displayedColumns=['id','profileName','email','country','vehicleCount','appName','lastLogin','action'];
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
    return this.commonService.getVehicleTypeIcon(type);
  }
  getCountryFlagByName(countryName?:string){
    return this.commonService.getCountryFlagByName(countryName);
  }
  async onFilterChangeTriggered(updateFilter:SearchCustomerModel){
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
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch(col){
        case "name:": this.filter.profileName=""; break;
        case "email:": this.filter.email=""; break;
        case "phone:": this.filter.phone=""; break;
        case "country:": this.filter.country=""; break;
        case "app:": this.filter.app=[]; break;
        default: return;
      }
      this.paginator.firstPage();
      this.setPagination(1,this.pageSize);
      this.loadData();
    }
  }
  async generateDescription(){
    this.filterDescription=[];
    if(this.filter.profileName && this.filter.profileName.length>0 ){
      this.filterDescription.push(`name: '${this.filter?.profileName}'`);
    }
    if(this.filter.email && this.filter.email.length>0){
      this.filterDescription.push(`email: '${this.filter?.email}'`);
    }
    if(this.filter?.phone){
      this.filterDescription.push(`phone: '${this.filter?.phone}'`);
    }
    if(this.filter?.country && this.filter.country.length>0){
      this.filterDescription.push(`country: '${this.filter?.country}'`);
    }
    if(this.filter?.app && this.filter.app.length>0){
      this.filterDescription.push(`app: '${this.filter?.appNames}'`);
    }
    return; 
  }
  async generateQueryOptions(){
    if(!this.filter){
      return;
    }
    let searchNameJson='';
    let searchEmailJson='';
    let searchPhoneJson='';
    let searchCountryJson='';
    let searchAppJson='';
    // const searchRoleJson=`{"field":"roles.id","operator":"eq","value":"3","combine":"and"}`;
    if(this.accountService.getRoleName()!==USER_ROLE.SUPER_ADMIN){
      searchAppJson =`{"field":"idApp","operator":"in","value":"${this.accountService.getAppId()}","combine":"and"}`;
    }
    if(this.filter.profileName && this.filter.profileName.length>0){
      searchNameJson =`{"field":"profileName","operator":"like","value":"${this.filter.profileName}","combine":"${this.commonService.combineAndOr(this.filter.andProfileName)}"}`;
    }
    if(this.filter.email && this.filter.email.length>0){
      searchEmailJson =`{"field":"email","operator":"like","value":"${this.filter.email}","combine":"${this.commonService.combineAndOr(this.filter.andEmail)}"}`;
    }
    if(this.filter.phone && this.filter.phone.length>0){
      searchPhoneJson =`{"field":"phone","operator":"like","value":"${this.filter.phone}","combine":"${this.commonService.combineAndOr(this.filter.andPhone)}"}`;
    }
    if(this.filter.country && this.filter.country.length>0){
      searchCountryJson =`{"field":"country","operator":"in","value":"${this.filter.country}","combine":"${this.commonService.combineAndOr(this.filter.andCountry)}"}`;
    }
    if(this.filter.app && this.filter.app.length>0){
      searchAppJson =`{"field":"idApp","operator":"in","value":"${this.filter.app}","combine":"${this.commonService.combineAndOr(this.filter.andApp)}"}`;
    }
    this.queryOptions.filtersJson =`[${this.commonService.concatJsonStrings(searchNameJson, searchEmailJson,searchPhoneJson,searchCountryJson, searchAppJson)}]`;

    // this.queryOptions.sortJson ='[{"field":"createdDate","order":"DESC"}]';
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    console.log('Query options:', this.queryOptions);
    
  }
  async loadData() {
    if(this.showContent===false) return;
    await this.generateQueryOptions();
    await this.generateDescription();
    
    this.isLoading = true;
    this.customerService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        console.log('customers response:',res);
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
      this.selectedCustomer= res.data?.result[0];
    }
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
  }

  onRowDoubleClick(customer:any): void {
    this.selectedCustomer= customer;
    console.log(`edit: ${this.editFlag} and view:${this.viewFlag}`)
    if(this.editFlag===true){
      this.router.navigate(['pages/users/edit-customer'], { queryParams: { id : this.selectedCustomer?.id } });
      return;
    }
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
      this.router.navigate([`pages/users/add-customer`]);
      break;
      case ACTION_MODE.EDIT: 
      this.router.navigate(['pages/users/edit-customer'], { queryParams: { id : id } });
      // this.router.navigate([`pages/users/edit-customer/${id}`]); 
      break;
      case ACTION_MODE.VIEW: this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.DELETE: break;
    }
  }
  toggleDrawer(status: boolean): void {
      this.showDetails=status;
      this.drawer.toggle();
  }
  async gotoShowDevices(customer:any){
    this.selectedCustomer= customer;
    if(this.selectedCustomer?.vehicleCount===0){
      this.snackbarService.showMessage('info',"Info.",'do not have any devices yet.');
      return;
    }
    if(this.selectedCustomer?.email){
      this.router.navigate(['pages/vehicles/list'], { queryParams: { email : this.selectedCustomer?.email } });
    }
  }
  async gotoChangePassword(customer:any){
    this.selectedCustomer= customer;
    const dialogRef = this.dialog.open(ManagePasswordDialogComponent, {
      width: '400px',
      disableClose: true,
      data: { customer: this.selectedCustomer, mode:'change' },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Password change request:', result);
        // Call your API to change the password
      }
    });
    // this.selectedCustomer= customer;
    // if(this.selectedCustomer?.id){
    //   this.router.navigate(['pages/users/change-password'], { queryParams: { id : this.selectedCustomer?.id } });
    // }
  }
  async gotoResetPassword(customer:any){
    console.log('selected customer :', customer);
    this.selectedCustomer= customer;
    const dialogRef = this.dialog.open(ManagePasswordDialogComponent, {
      width: '400px',
      disableClose: true,
      data: { customer: this.selectedCustomer, mode:'reset' },
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Password change request:', result);
        // Call your API to change the password
      }
    });
    // this.selectedCustomer= customer;
    // if(this.selectedCustomer?.id){
    //   this.router.navigate(['pages/users/reset-password'], { queryParams: { id : this.selectedCustomer?.id } });
    // }
  }
  async gotoDeleteCustomer(customer:any){
    console.log('selected customer :', customer);
    this.selectedCustomer= customer;
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '360px',
      data: { 
        title: `Confirm Delete`, 
        titleIcon:'help_outline',
        message: `Are you sure you want to delete customer: ${customer?.email}?`,
        confirmText:'Delete',
        cancelText:'cancel'
       }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('delete customer permitted');
        this.isLoading = true;
        this.userService.deleteCustomer(this.selectedCustomer?.id).subscribe({
          next: (res) => {
            console.log('customers response:',res);
            if (!res.success) {
              this.snackbarService.showMessage('error',"Failure",res.message);
            }
            return this.snackbarService.showMessage('success',res.message);;
          },
          error: (err) => {
            this.snackbarService.showMessage('error',"Failure",err.message);
          },
          complete: () => {
          this.isLoading=false;
          }
        });
      }
    });
  }
  async onCustomerLogin(customer:any){
    this.selectedCustomer= customer;
    console.log('selected customer :', customer);
    this.isLoading = true;
    this.appInfoService.getOne({id:this.selectedCustomer?.appId}).subscribe({
      next: (res) => {
        console.log('customers response:',res);
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        const url= res.data?.result.webAppUrl;
        console.log('response from app:', res);
        window.open(url, '_blank');
        return;
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
      },
      complete: () => {
       this.isLoading=false;
      }
    });
  }
}
