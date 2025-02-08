import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { AppInfoApiService, CountryApiService,  } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CountryInfoDto, } from '@bugz-mono/shared-dtos';
import { SearchCustomerModel } from '../../../models/search/search-customer.model';
import { BaseSearchComponent } from 'maark-web/src/shared/base-components/base-search.component';
import { AccountsService } from 'maark-web/src/services/account.service';

@Component({
  selector: 'app-search-customers',
  templateUrl: './search-customers.component.html',
  styleUrls: ['./search-customers.component.scss'],
})

export class SearchCustomersComponent extends BaseSearchComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchCustomerModel= new SearchCustomerModel();
  @Output() onFilterChange = new EventEmitter<SearchCustomerModel>(); 

  countries?:CountryInfoDto[]=[];
  apps?:any[]=[];

  constructor(
    private readonly countryService: CountryApiService,
    private readonly appService: AppInfoApiService,
    accountService: AccountsService
  ){
    super(accountService);
    this.filter= new SearchCustomerModel();
  }

  ngOnInit() {
    this.loadCountries();
    this.loadApps();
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
  
  onItemSelect(item: any) {
    console.log(item);
  }

  onSelectAll(items: any) {
    console.log(items);
  }
  
  onModelChange(): void {
    if(this.filter.app){
      this.filter.appNames = this.filter.app?.map(id => this.apps?.find(app => app.id === id)?.name)
      .filter(name => !!name) // Filter out undefined/null values
      .join(', '); 
    }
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
