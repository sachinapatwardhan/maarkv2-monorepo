import { Component,  OnInit,  ViewChild, } from '@angular/core';
import { ISearchRole, } from '../../../models/search/search-role.interface';
import { UsersApiService } from '@bugz-mono/shared-services';
import { BaseEntityListComponent } from '../../../shared/base-components/base-entity-list.component';
import { PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { ACTION_MODE } from '../../../shared/common.enum';
import { MatExpansionPanel } from '@angular/material/expansion';
import { QueryRequestDto, RoleInfoDto } from '@bugz-mono/shared-dtos';


@Component({
  selector: 'app-list-roles',
  templateUrl: './list-roles.component.html',
  styleUrl: './list-roles.component.scss'
})
export class ListRolesComponent extends BaseEntityListComponent<RoleInfoDto> implements OnInit  {

  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;
  filter: ISearchRole = { name:'',  close:false };
  filterDescription='';
  queryOptions : QueryRequestDto={};

  ACTION_MODE=ACTION_MODE;
  
  constructor(
    private readonly usersService: UsersApiService,
    private router: Router,
    private route: ActivatedRoute
  ){
    super();
  }

  override ngOnInit(): void {
    
    super.ngOnInit();
    this.showContent=true;
    this.addFlag=true;
    this.editFlag=true;
    this.viewFlag=true;
    this.deleteFlag=true;
    this.displayedColumns=['id','username','email','profileName','action',];
    this.loadData();

  }

  async onFilterChangeTriggered(updateFilter:ISearchRole){
    if(updateFilter.close){
      this.panel?.toggle();
    }
    this.filter= updateFilter;
    this.filterDescription=`role like ${this.filter.name}`;
    this.loadData();
  }


  async loadData() {
    
    this.queryOptions={
      filtersJson : `[{"field":"email","operator":"like","value":"${this.filter.name}"}]`,
      sortJson:'[{"field":"username","order":"DESC"}]',
      paginationJson: `{"page":${this.pageNo},"limit":${this.pageSize}}`,
    }
    
    this.usersService.getUsers(this.queryOptions).subscribe({
      next: (res) => {
        if (!res.success) {
          return this.openSnackBar(res.message, "Error");
        }
        this.reapplyDataSource(res);
      },
      error: (err) => {
        this.openSnackBar('Unable to get users. Maybe connectivity issue?'+ err, "API Error");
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

  onActionClick(mode:ACTION_MODE, id?:number){
    switch(mode){
      case ACTION_MODE.ADD: 
        this.router.navigate([`../${mode}`], { relativeTo: this.route });
        break;
      case ACTION_MODE.EDIT:
        this.router.navigate([`../${mode}`, id], { relativeTo: this.route });
        break;
      case ACTION_MODE.VIEW:
        this.router.navigate([`../${mode}`, id], { relativeTo: this.route });
        break;
      case ACTION_MODE.DELETE:
        break;
    }
  }

  
  
}
