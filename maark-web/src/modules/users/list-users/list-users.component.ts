import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { SearchUserModel, } from '../../../models/search/search-user.model';
import { UsersApiService } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE, DISPLAY_MODE, USER_ROLE } from '../../../shared/common.enum';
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
  filterDescription:string[]=[];
  queryOptions : QueryRequestDto={};
  viewRolesFlag=false;
  
  constructor(
    breakpointObserver: BreakpointObserver,
    private readonly commonService: CommonService,
    private readonly usersService: UsersApiService,
    private router: Router,
    private route: ActivatedRoute,
    accountService: AccountsService,
    private snackbarService : SnackbarService
  ){
    super(breakpointObserver,accountService);
  }
  override ngOnInit(): void {
    
    super.ngOnInit();

    this.showContent= this.hasPermission('USERS.LISTING');
    this.addFlag= this.hasPermission('USERS.CREATE');
    this.editFlag= this.hasPermission('USERS.UPDATE');
    this.deleteFlag= this.hasPermission('USERS.DELETE');

    this.displayedColumns=['id','username','email','roleNames','country','action'];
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
  
  async generateDescription(){
    this.filterDescription=[];
    if(this.filter.role && this.filter.role.length>0 ){
      this.filterDescription.push(`role: '${this.filter?.roleNames}'`);
    }
    return; 
  }
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch(col){
        case "role:": this.filter.roleNames=""; break;
        default: return;
      }
      this.paginator.firstPage();
      this.setPagination(1,this.pageSize);
      this.loadData();
    }
  }
  async onFilterChangeTriggered(updateFilter:SearchUserModel){
    if(updateFilter.close){
      this.panel?.toggle();
    }
    this.filter= updateFilter;
    await this.generateDescription();
    this.paginator.firstPage();
    this.setPagination(1,this.pageSize);
    this.loadData();
  }
  onRowClick(row:any): void {
    console.log('selected row:',row);
    this.router.navigate(['pages/users/edit-user'], { queryParams: { id : row.id } });
    // this.router.navigate([`pages/users/edit`, row.id]);
  }

  async generateQueryOptions(){
    let searchNameJson='';
    if(!this.filter){
      return;
    }
    let searchAppJson ='';
    if(this.accountService.getRoleName()!== USER_ROLE.SUPER_ADMIN){
      searchAppJson =`{"field":"idApp","operator":"in","value":"${this.accountService.getAppId()}","combine":"and"}`;
    }
    if(this.filter.app && this.filter.app.length>0){
      searchAppJson =`{"field":"idApp","operator":"in","value":"${this.filter.app}","combine":"${this.commonService.combineAndOr(this.filter.andApp)}"}`;
    }
    if(this.filter.name && this.filter.name.length>0){
      searchNameJson =`{"field":"username","operator":"like","value":"${this.filter.name}","combine":"${this.commonService.combineAndOr(this.filter.andName)}"}`;
    }
    let searchEmailJson='';
    if(this.filter.email && this.filter.email.length>0){
      searchEmailJson=`{"field":"email","operator":"like","value":"${this.filter.email}","combine":"${this.commonService.combineAndOr(this.filter.andEmail)}"}`;
    }
    let searchProfileNameJson='';
    if(this.filter.profileName && this.filter.profileName.length>0){
      searchProfileNameJson=`{"field":"profileName","operator":"like","value":"${this.filter.profileName}","combine":"${this.commonService.combineAndOr(this.filter.andprofileName)}"}`;
    }
    let searchRoleJson='';
    if(this.filter.role && this.filter.role.length>0){
      searchRoleJson =`{"field":"userRoles.roleId","operator":"in","value":"${this.filter.role}","combine":"${this.commonService.combineAndOr(this.filter.andRole)}"}`;
    }
    
    let searchGenderJson='';
    if(this.filter.gender && this.filter.gender.length>0){
      searchGenderJson =`{"field":"gender","operator":"like","value":"${this.filter.gender}","combine":"${this.commonService.combineAndOr(this.filter.andGender)}"}`;
    }
    let searchCountryJson='';
    if(this.filter.country && this.filter.country.length>0){
      searchCountryJson =`{"field":"country","operator":"like","value":"${this.filter.country}","combine":"${this.commonService.combineAndOr(this.filter.andCountry)}"}`;
    }
  
    this.queryOptions.filtersJson =`[${this.commonService.concatJsonStrings(searchAppJson,searchNameJson, searchEmailJson, searchProfileNameJson, searchRoleJson, searchGenderJson, searchCountryJson)}]`;
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
    
   
  }
  
  async loadData() {
    if(this.showContent===false) return;
    await this.generateQueryOptions();
    // console.log('JSON:',this.queryOptions)
    this.usersService.getAll(this.queryOptions).subscribe({
      next: (res) => {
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
      case ACTION_MODE.ADD: 
        this.router.navigate(['pages/users/add-user'], { queryParams: { id : id } }); break;
      case ACTION_MODE.EDIT:
        this.router.navigate(['pages/users/edit-user'], { queryParams: { id : id } }); break;
      case ACTION_MODE.VIEW: 
        this.router.navigate([`../${mode}`, id], { relativeTo: this.route }); break;
      case ACTION_MODE.DELETE: 
        break;
    }
  }
 
}
