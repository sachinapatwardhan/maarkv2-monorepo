import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { SearchUserModel } from '../../../models/search/search-user.model';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { DistributorsApiService, } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { SearchLicenceModel } from '../../../models/search/search-licence.model';

@Component({
  selector: 'app-search-licences',
  templateUrl: './search-licences.component.html',
  styleUrls: ['./search-licences.component.scss'],
})

export class SearchLicencesComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchLicenceModel= new SearchLicenceModel();
  @Output() onFilterChange = new EventEmitter<SearchUserModel>(); 

  distributors?:any[]=[];
  constructor(
    private readonly distributorsService: DistributorsApiService,){
    this.filter= new SearchLicenceModel();
  }

  ngOnInit() {
    this.loadDistributors();
  }
  
  async loadDistributors(){
    this.distributorsService.getAll().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.distributors = res.data?.result?? [];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get Distributors.', "API Error");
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
    this.onFilterChange.emit(this.filter);
   
  }

  triggerSearch(): void {
    this.filter.close=true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters(){
    this.filter= new SearchDeviceModel();
    this.filter.licenceStatus="ExpiringSoon";
    this.onFilterChange.emit(this.filter);
  }

  
}
