import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { CountryApiService,  } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CountryInfoDto, } from '@bugz-mono/shared-dtos';
import { SearchCustomerModel } from '../../../models/search/search-customer.model';

@Component({
  selector: 'app-search-customers',
  templateUrl: './search-customers.component.html',
  styleUrls: ['./search-customers.component.scss'],
})

export class SearchCustomersComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchCustomerModel= new SearchCustomerModel();
  @Output() onFilterChange = new EventEmitter<SearchCustomerModel>(); 

  countries?:CountryInfoDto[]=[];

  constructor(
    private readonly countryService: CountryApiService,){
    this.filter= new SearchCustomerModel();
  }

  ngOnInit() {
    this.loadCountries();
  }
  
  async loadCountries(){
    this.countryService.getAll().subscribe({
      next: (res) => {
        console.log('countries response:',res);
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
    this.filter= new SearchCustomerModel();
    this.onFilterChange.emit(this.filter);
  }

  
}
