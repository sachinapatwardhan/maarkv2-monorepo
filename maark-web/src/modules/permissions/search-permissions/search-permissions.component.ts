import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { SearchPermissionModel } from '../../../models/search/search-permission.model';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { PermisionsApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-search-permissions',
  templateUrl: './search-permissions.component.html',
  styleUrls: ['./search-permissions.component.scss'],
})

export class SearchPermissionsComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchPermissionModel= new SearchPermissionModel();
  @Output() onFilterChange = new EventEmitter<SearchPermissionModel>(); 

  roles?:any[]=[];
  
  dropdownSettings :IDropdownSettings = {
      singleSelection: false,
      idField: 'item_id',
      textField: 'item_text',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };

  constructor(private readonly permissionsService: PermisionsApiService,){
    this.filter= new SearchPermissionModel();
  }

  ngOnInit() {
    
  }
  
  onItemSelect(item: any) {
    console.log(item);
  }

  onSelectAll(items: any) {
    console.log(items);
  }
  onModelChange(): void {
    this.filter.close=false;
    this.onFilterChange.emit(this.filter);
   
  }

  triggerSearch(): void {
    this.filter.close=true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters(){
    this.filter= new SearchPermissionModel();
    this.onFilterChange.emit(this.filter);
  }

  
}
