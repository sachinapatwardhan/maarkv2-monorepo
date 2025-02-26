import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { SearchUserModel } from '../../../models/search/search-user.model';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { AppInfoApiService, RolesApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BaseSearchComponent } from '../../../shared/base-components/base-search.component';
import { AccountsService } from '../../../services/account.service';

@Component({
  selector: 'app-search-users',
  templateUrl: './search-users.component.html',
  styleUrls: ['./search-users.component.scss'],
})

export class SearchUsersComponent extends BaseSearchComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchUserModel= new SearchUserModel();
  @Output() onFilterChange = new EventEmitter<SearchUserModel>(); 

  roles?:any[]=[];
  apps?:any[]=[];

  dropdownSettings :IDropdownSettings = {
      singleSelection: false,
      idField: 'item_id',
      textField: 'item_text',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };

  constructor(
    private readonly rolesService: RolesApiService,
    private readonly appService: AppInfoApiService,
    accountService: AccountsService){
    super(accountService);
    this.filter= new SearchUserModel();
  }

  ngOnInit() {
    this.loadRoles();
    this.loadApps();
  }
  async loadApps(){
    this.appService.getList().subscribe({
      next: (res) => {
        // console.log('apps response:',res);
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.apps = res.data?.result ?? [];
      }, 
      error: (err) => {
        return this._snackBar.open('Unable to get apps.', "API Error");
      }
    });
  }
  async loadRoles(){
    this.rolesService.getList().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.roles = res.data?.result?? [];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get users. Maybe connectivity issue?'+ err, "API Error");
      }
    });
  }

  onItemSelect(item: any) {
    console.log(item);
  }

  onSelectAll(items: any) {
    console.log(items);
  }
  onModelChange(): void {
    this.filter.close=false;
    if(this.filter.role){
      this.filter.roleNames = this.filter.role?.map(id => this.roles?.find(role => role.id === id)?.name)
      .filter(name => !!name) // Filter out undefined/null values
      .join(', '); 
    }
    this.onFilterChange.emit(this.filter);
   
  }

  triggerSearch(): void {
    this.filter.close=true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters(){
    this.filter= new SearchUserModel();
    this.onFilterChange.emit(this.filter);
  }

  
}
