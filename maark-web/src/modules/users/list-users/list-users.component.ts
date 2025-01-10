import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { SearchUserModel, } from '../../../models/search/search-user.model';
import { UsersApiService } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto, UserInfoDto } from '@bugz-mono/shared-dtos';
import { BreakpointObserver } from '@angular/cdk/layout';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';
@Component({
  selector: 'app-list-users',
  templateUrl: './list-users.component.html',
  styleUrl: './list-users.component.scss'
})
export class ListUsersComponent extends BaseEntityListComponent<UserInfoDto> implements OnInit  {
  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchUserModel= new SearchUserModel();
  filterDescription='';
  queryOptions : QueryRequestDto={};
  viewRolesFlag=false;
  
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
    private readonly usersService: UsersApiService,
    private router: Router,
    private route: ActivatedRoute,
    private accountService: AccountsService,
    private snackbarService : SnackbarService
  ){
    super(breakpointObserver);
  }
  override ngOnInit(): void {
    
    super.ngOnInit();
    this.showContent=true;
    this.displayedColumns=['id','username','email','profileName','roleNames','gender','country','action'];
    // "id","username","email","profileName","gender","country","roleNames"
    this.loadData();
    this.accountService.permissionsStream.subscribe(res=>{
      if(res){
        // this.showContent=res.includes('USER.LISTING');
        // this.addFlag = res.includes('USER.ADD');
        // this.editFlag = res.includes('USER.EDIT');
        // this.deleteFlag= res.includes('USER.DELETE');
        // this.viewRolesFlag = res.includes('ROLE.LISTING');
        this.showContent=this.addFlag=this.editFlag=this.viewFlag= this.deleteFlag= this.viewRolesFlag=true;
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
  
  async onFilterChangeTriggered(updateFilter:SearchUserModel){
    if(updateFilter.close){
      this.panel?.toggle();
    }
    this.filter= updateFilter;
    this.filterDescription= await this.generateDescription();
    this.paginator.firstPage();
    this.setPagination(1,this.pageSize);
    this.loadData();
  }
  async generateDescription(){
    let expr='';
    if(this.filter.name && this.filter.name.length>0 ){
      expr+=` User Name like '${this.filter?.name}}' ${this.filter?.andName?'and':'or'}`;
    }
    if(this.filter.email && this.filter.email.length>0){
      expr+=` Email like '${this.filter?.email}}' ${this.filter?.andEmail?'and':'or'}`;
    }
    if(this.filter?.profileName){
      expr+=` Profile Name like '${this.filter?.profileName}' ${this.filter?.andprofileName?'and':'or'}`;
    }
    if(this.filter?.role){
      expr+=` RoleIds in (${this.filter?.role}) ${this.filter?.andRole?'and':'or'}`;
    }
    if(this.filter?.gender){
      expr+=` Gender : ${this.filter?.gender} ${this.filter?.andGender?'and':'or'}`;
    }
    if(this.filter?.country){
      expr+=` Country : ${this.filter?.country} ${this.filter?.andCountry?'and':'or'}`;
    }
    if (expr.endsWith("and")) {
      expr = expr.substring(0, expr.length - 3);
    } else if (expr.endsWith("or")) {
      expr = expr.substring(0, expr.length - 2);
    }
    return expr; 
  }

  async generateQueryOptions(){
    let searchNameJson='';
    if(!this.filter){
      return;
    }
    if(this.filter.name && this.filter.name.length>0){
      searchNameJson =`{"field":"username","operator":"like","value":"${this.filter.name}","combine":"${this.commonServie.combineAndOr(this.filter.andName)}"}`;
    }
    let searchEmailJson='';
    if(this.filter.email && this.filter.email.length>0){
      searchEmailJson=`{"field":"email","operator":"like","value":"${this.filter.email}","combine":"${this.commonServie.combineAndOr(this.filter.andEmail)}"}`;
    }
    let searchProfileNameJson='';
    if(this.filter.profileName && this.filter.profileName.length>0){
      searchProfileNameJson=`{"field":"profileName","operator":"like","value":"${this.filter.profileName}","combine":"${this.commonServie.combineAndOr(this.filter.andprofileName)}"}`;
    }
    let searchRoleJson='';
    if(this.filter.role && this.filter.role.length>0){
      searchRoleJson =`{"field":"role.id","operator":"in","value":"${this.filter.role}","combine":"${this.commonServie.combineAndOr(this.filter.andRole)}"}`;
    }
    let searchGenderJson='';
    if(this.filter.gender && this.filter.gender.length>0){
      searchGenderJson =`{"field":"gender","operator":"like","value":"${this.filter.gender}","combine":"${this.commonServie.combineAndOr(this.filter.andGender)}"}`;
    }
    let searchCountryJson='';
    if(this.filter.country && this.filter.country.length>0){
      searchCountryJson =`{"field":"country","operator":"like","value":"${this.filter.country}","combine":"${this.commonServie.combineAndOr(this.filter.andCountry)}"}`;
    }
  
    this.queryOptions.filtersJson =`[${this.commonServie.concatJsonStrings(searchNameJson, searchEmailJson, searchProfileNameJson, searchRoleJson, searchGenderJson, searchCountryJson)}]`;
    this.queryOptions.sortJson ='[{"field":"username","order":"ASC"}]';
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    this.queryOptions.joinsJson=`[{"relation":"tblroles","alias":"role","type":"left"}]`;
   
  }
  async loadData() {
    await this.generateQueryOptions();
    // console.log('JSON:',this.queryOptions)
    this.usersService.getUsers(this.queryOptions).subscribe({
      next: (res) => {
        console.log('users response:',res);
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message,);
        }
        this.reapplyDataSource(res);
      },
      error: (err) => {
        this.snackbarService.showMessage("error", err as string);
      },
      
    });
  }
  reapplyDataSource(res: any): void {
    // console.log(res.data?.result??[]);
    this.entities = res.data?.result?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
    this.snackbarService.showMessage("success",`found ${this.dataSourceFilteredLength} Users`);
  }
  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
  }
  
  onActionClick(mode:ACTION_MODE, id?:number){
    switch(mode){
      case ACTION_MODE.ADD: this.router.navigate([`../${mode}`], { relativeTo: this.route }); break;
      case ACTION_MODE.EDIT: this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.VIEW: this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.DELETE: break;
    }
  }
 
}
