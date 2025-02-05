import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { TelCompanyApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchTelCompanyModel } from 'maark-web/src/models/search/search-telcompany.model';

@Component({
  selector: 'app-search-telcompany',
  templateUrl: './search-telcompany.component.html',
  styleUrls: ['./search-telcompany.component.scss'],
})

export class SearchTelCompanyComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchTelCompanyModel= new SearchTelCompanyModel();
  @Output() onFilterChange = new EventEmitter<SearchTelCompanyModel>(); 

  
  dropdownSettings :IDropdownSettings = {
      singleSelection: false,
      idField: 'item_id',
      textField: 'item_text',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };

  constructor(){
    this.filter= new SearchTelCompanyModel();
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
    this.filter= new SearchTelCompanyModel();
    this.onFilterChange.emit(this.filter);
  }

  
}
