import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { SearchUserModel, } from '../../../models/search/search-user.model';
import { PermisionsApiService, RolesApiService, UsersApiService } from '@bugz-mono/shared-services';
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
import { SearchPermissionModel } from '../../../models/search/search-permission.model';
@Component({
  selector: 'app-list-permissions',
  templateUrl: './list-permissions.component.html',
  styleUrl: './list-permissions.component.scss'
})
export class ListPermissionsComponent extends BaseEntityListComponent<any> implements OnInit  {
  ACTION_MODE=ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;

  filter: SearchPermissionModel= new SearchPermissionModel();
  filterDescription:string[]=[];
  queryOptions : QueryRequestDto={};
  viewRolesFlag=false;
  
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    breakpointObserver: BreakpointObserver,
    private readonly commonServie: CommonService,
    private readonly permissionsService: PermisionsApiService,
    accountService: AccountsService,
    private snackbarService : SnackbarService
  ){
    super(breakpointObserver, accountService);
  }
  override ngOnInit(): void {
    
    super.ngOnInit();
    this.showContent=true;
    this.displayedColumns=['id','code','description','roleNames','action'];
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
  
  async generateDescription(){
    this.filterDescription=[];
    if(this.filter.name && this.filter.name.length>0 ){
      this.filterDescription.push(`permission: '${this.filter?.name}'`);
    }
    return; 
  }
  removeFilter(chip: string): void {
    const index = this.filterDescription.indexOf(chip);
    if (index >= 0) {
      const col = this.filterDescription[index].split(' ')[0];
      switch(col){
        case "code:": this.filter.name=""; break;
        default: return;
      }
      this.paginator.firstPage();
      this.setPagination(1,this.pageSize);
      this.loadData();
    }
  }
  async onFilterChangeTriggered(updateFilter:SearchPermissionModel){
    if(updateFilter.close){
      this.panel?.toggle();
    }
    this.filter= updateFilter;
    await this.generateDescription();
    this.paginator.firstPage();
    this.setPagination(1,this.pageSize);
    this.loadData();
  }


  async generateQueryOptions(){
    let searchNameJson='';
    if(!this.filter){
      return;
    }
    if(this.filter.name && this.filter.name.length>0){
      searchNameJson =`{"field":"code","operator":"like","value":"${this.filter.name}","combine":"${this.commonServie.combineAndOr(this.filter.andName)}"}`;
    }
    this.queryOptions.filtersJson =`[${this.commonServie.concatJsonStrings(searchNameJson)}]`;
    this.queryOptions.paginationJson= `{"page":${this.pageNo},"limit":${this.pageSize}}`;
  }
  
  async loadData() {
    await this.generateQueryOptions();
    this.isLoading = true;
    this.permissionsService.getAll(this.queryOptions).subscribe({
      next: (res) => {
        console.log('roles response:',res);
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message,);
        }
        this.reapplyDataSource(res);
      },
      error: (err) => {
        this.snackbarService.showMessage("error", err as string);
      },
      complete: () => {
        this.isLoading=false;
       }
    });
  }

  onRowClick(row:any): void {
    console.log('selected row:',row);
    this.router.navigate([`pages/permissions/edit`, row.id]);
  }

  reapplyDataSource(res: any): void {
    // console.log(res.data?.result??[]);
    this.entities = res.data?.result?? [];
    this.dataSourceFilteredLength = res.data?.resultCount;
    this.snackbarService.showMessage("success",`found ${this.dataSourceFilteredLength} Roles`);
  }

  gridChange(event: PageEvent): void {
    this.setPagination(event.pageIndex+1,event.pageSize)
    this.loadData();
  }
  
  onActionClick(mode:ACTION_MODE, id?:number){
    switch(mode){
      case ACTION_MODE.ADD: this.router.navigate([`pages/permissions/${mode}`]); break;
      case ACTION_MODE.EDIT: this.router.navigate([`pages/permissions/${mode}`, id]); break;
      case ACTION_MODE.VIEW: this.router.navigate([`pages/permissions/${mode}`, id]); break;
      case ACTION_MODE.DELETE: break;
    }
  }
 
}
