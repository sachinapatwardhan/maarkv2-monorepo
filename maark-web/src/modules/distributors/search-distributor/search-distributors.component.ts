import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { CountryApiService,  } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CountryInfoDto, } from '@bugz-mono/shared-dtos';
import { SearchDistributorModel } from '../../../models/search/search-distributor.model';

@Component({
  selector: 'app-search-distributors',
  templateUrl: './search-distributors.component.html',
  styleUrls: ['./search-distributors.component.scss'],
})

export class SearchDistributorsComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchDistributorModel= new SearchDistributorModel();
  @Output() onFilterChange = new EventEmitter<SearchDistributorModel>(); 

  countries?:CountryInfoDto[]=[];

  constructor(
    private readonly countryService: CountryApiService,){
    this.filter= new SearchDistributorModel();
  }

  ngOnInit() {
    this.loadCountries();
  }
  
  async loadCountries(){
    this.countryService.getAll().subscribe({
      next: (res) => {
        // console.log('countries response:',res);
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.countries = res.data?.result as CountryInfoDto[];
      }, 
      error: (err) => {
        return this._snackBar.open('Unable to get countries.', "API Error");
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
    this.filter= new SearchDistributorModel();
    this.onFilterChange.emit(this.filter);
  }

  
}
