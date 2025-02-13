import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { SearchUserModel, } from '../../../models/search/search-user.model';
import { SimDetailsApiService, } from '@bugz-mono/shared-services';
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
  filterDescription='';
  queryOptions : QueryRequestDto={};

  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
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

    this.displayedColumns=['id','serialNum','phoneNum','telCompany.name','createdDate','startDate','status','spoilDate','action'];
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

  async generateQueryOptions(){
    if(!this.filter){
      return;
    }
    let searchSerialJson='';
    let searchPhoneJson='';
    let searchSimStatusJson='';
    let searchTelCompanyJson='';
    
    if(this.filter.serialNum && this.filter.serialNum.length>0){
      searchSerialJson =`{"field":"serialNum","operator":"like","value":"${this.filter.serialNum}","combine":"${this.commonServie.combineAndOr(this.filter.andSerialNum)}"}`;
    }
    if(this.filter.phoneNum && this.filter.phoneNum.length>0){
      searchPhoneJson =`{"field":"phoneNum","operator":"like","value":"${this.filter.phoneNum}","combine":"${this.commonServie.combineAndOr(this.filter.andPhoneNum)}"}`;
    }
    if(this.filter.simStatus && this.filter.simStatus.length>0){
      searchSimStatusJson =`{"field":"status","operator":"eq","value":"${this.filter.simStatus}","combine":"${this.commonServie.combineAndOr(this.filter.andSimStatus)}"}`;
    }
    if(this.filter.telCompany && this.filter.telCompany.length>0){
      searchTelCompanyJson =`{"field":"idTelCo","operator":"in","value":"${this.filter.telCompany}","combine":"${this.commonServie.combineAndOr(this.filter.andTelCompany)}"}`;
    }
    this.queryOptions.filtersJson =`[${this.commonServie.concatJsonStrings(searchSerialJson,searchPhoneJson, searchSimStatusJson, searchTelCompanyJson)}]`;
    this.queryOptions.sortJson ='[{"field":"createdDate","order":"DESC"}]';
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    
  }
  async loadData() {
    await this.generateQueryOptions();
    console.log('JSON query options:',this.queryOptions)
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
      }
    });
  }
  reapplyDataSource(res: any): void {
    // console.log(res.data?.result??[]);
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
      this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); 
      break;
      case ACTION_MODE.VIEW: this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.DELETE: break;
    }
  }
 
}
