import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { SearchUserModel, } from '../../../models/search/search-user.model';
import { SimDetailsApiService, } from '@bugz-mono/shared-services';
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
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { SearchSimDetailModel } from 'maark-web/src/models/search/search-sim-detail.model';

@Component({
  selector: 'app-list-sim-details',
  templateUrl: './list-sim-details.component.html',
  styleUrl: './list-sim-details.component.scss'
})
export class ListSimDetailsComponent extends BaseEntityListComponent<any> implements OnInit  {
  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchSimDetailModel= new SearchSimDetailModel();
  filterDescription:string[]=[];
  queryOptions : QueryRequestDto={};

  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonService: CommonService,
    private readonly simDetailsService: SimDetailsApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService : SnackbarService
  ){
    super(breakpointObserver, accountService);
  }
  override ngOnInit(): void {
    super.ngOnInit();

    this.showContent= this.hasPermission('SIM.LISTING');
    this.addFlag= this.hasPermission('SIM.CREATE');
    this.editFlag= this.hasPermission('SIM.UPDATE');
    this.deleteFlag= this.hasPermission('SIM.DELETE');
    console.log('has add permission: ',this.addFlag);

    this.displayedColumns=['id','serialNum','simInfo','device','vehicle','createdDate','startDate','status','action'];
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

  getStatusTooltip(element: any): string {
    return `${element.status}`;
    
  }
  async onFilterChangeTriggered(updateFilter:SearchUserModel){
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
        case "app:": this.filter.app=[]; break;
        case "serial:": this.filter.serialNum=""; break;
        case "phone:": this.filter.phoneNum=""; break;
        case "status:": this.filter.simStatus=""; break;
        case "telCo:": this.filter.telCompany=[]; break;
        default: return;
      }
      this.paginator.firstPage();
      this.setPagination(1,this.pageSize);
      this.loadData();
    }
  }
  async generateDescription(){
    this.filterDescription=[];
    if(this.filter?.app && this.filter.app.length>0){
      this.filterDescription.push(`app: '${this.filter?.appNames}'`);
    }
    if(this.filter?.telCompany && this.filter.telCompany.length>0){
      this.filterDescription.push(`telCo: '${this.filter?.telCompanyNames}'`);
    }
    if(this.filter.serialNum && this.filter.serialNum.length>0 ){
      this.filterDescription.push(`serial: '${this.filter?.serialNum}'`);
    }
    if(this.filter?.phoneNum){
      this.filterDescription.push(`phone: '${this.filter?.phoneNum}'`);
    }
    if(this.filter?.simStatus){
      this.filterDescription.push(`status: '${this.filter?.simStatus}'`);
    }
    return; 
  }
  async generateQueryOptions(){
    if(!this.filter){
      return;
    }
    let searchSerialJson='';
    let searchPhoneJson='';
    let searchSimStatusJson='';
    let searchTelCompanyJson='';
    let searchAppJson ='';
    if(this.accountService.getRoleName()!== USER_ROLE.SUPER_ADMIN){
      searchAppJson =`{"field":"idApp","operator":"in","value":"${this.accountService.getAppId()}","combine":"and"}`;
    }
    if(this.filter.app && this.filter.app.length>0){
      searchAppJson =`{"field":"idApp","operator":"in","value":"${this.filter.app}","combine":"${this.commonService.combineAndOr(this.filter.andApp)}"}`;
    }
    
    if(this.filter.serialNum && this.filter.serialNum.length>0){
      searchSerialJson =`{"field":"serialNum","operator":"like","value":"${this.filter.serialNum}","combine":"${this.commonService.combineAndOr(this.filter.andSerialNum)}"}`;
    }
    if(this.filter.phoneNum && this.filter.phoneNum.length>0){
      searchPhoneJson =`{"field":"phoneNum","operator":"like","value":"${this.filter.phoneNum}","combine":"${this.commonService.combineAndOr(this.filter.andPhoneNum)}"}`;
    }
    if(this.filter.simStatus && this.filter.simStatus.length>0){
      searchSimStatusJson =`{"field":"status","operator":"eq","value":"${this.filter.simStatus}","combine":"${this.commonService.combineAndOr(this.filter.andSimStatus)}"}`;
    }
    if(this.filter.telCompany && this.filter.telCompany.length>0){
      searchTelCompanyJson =`{"field":"idTelCo","operator":"in","value":"${this.filter.telCompany}","combine":"${this.commonService.combineAndOr(this.filter.andTelCompany)}"}`;
    }
    this.queryOptions.filtersJson =`[${this.commonService.concatJsonStrings(searchAppJson,searchSerialJson,searchPhoneJson, searchSimStatusJson, searchTelCompanyJson)}]`;
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    
  }
  async loadData() {
    if(this.showContent===false) return;
    await this.generateQueryOptions();
    await this.generateDescription();
    
    this.isLoading=true;
    this.simDetailsService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        console.log('sim details response:',res);
        if (!res.success) {
          return this.snackbarService.showMessage("error",res.message,);
        }
        this.reapplyDataSource(res);
      },
      error: (err) => {
        this.snackbarService.showMessage("error",'Unable to get sim details.');
      },
      complete: () => {
       this.isLoading=false;
      }
    });
  }
  reapplyDataSource(res: any): void {
    this.entities = res.data?.result?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
    this.snackbarService.showMessage("success",`found ${this.dataSourceFilteredLength} Sim Details`,);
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
      this.router.navigate(['pages/sim-details/edit'], { queryParams: { id : id} });
      break;
      case ACTION_MODE.VIEW: this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.DELETE: break;
    }
  }
 
}
