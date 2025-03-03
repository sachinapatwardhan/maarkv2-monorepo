import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { AppInfoApiService, CountryApiService, GPSDevicesApiService, TelCompanyApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { CountryInfoDto, TelCompanyInfoDto } from '@bugz-mono/shared-dtos';
import { BaseSearchComponent } from 'maark-web/src/shared/base-components/base-search.component';
import { AccountsService } from 'maark-web/src/services/account.service';

@Component({
  selector: 'app-search-devices',
  templateUrl: './search-devices.component.html',
  styleUrls: ['./search-devices.component.scss'],
})

export class SearchDevicesComponent extends BaseSearchComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchDeviceModel= new SearchDeviceModel();
  @Output() onFilterChange = new EventEmitter<SearchDeviceModel>(); 

  apps?:any[]=[];
  types?:any[]=[];
  statuses:any[]=[];
  telCompanies?:TelCompanyInfoDto[]=[];
  countries?:CountryInfoDto[]=[];


  constructor(
    private readonly appService: AppInfoApiService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly telCompanyService : TelCompanyApiService,
    private readonly countryService: CountryApiService,
    accountService: AccountsService){
      super(accountService);
      this.filter= new SearchDeviceModel();
  }

  ngOnInit() {
    this.loadApps();
    this.loadTypes();
    this.loadStatuses();
    this.loadTelCompanies();
    this.loadCountries();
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
  async loadTypes(){
    this.devicesService.getDeviceTypes().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.types = res.data?.result?? [];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get types.', "API Error");
      }
    });
  }
  async loadStatuses(){
    this.devicesService.getDeviceStatuses().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.statuses = res.data?.result?? [];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get statuses.', "API Error");
      }
    });
  }
  
  async loadTelCompanies(){
    this.telCompanyService.getAll().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.telCompanies = res.data?.result?? [] as TelCompanyInfoDto[];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get Tel. Companies.', "API Error");
      }
    });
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
    if(this.filter.country){
      this.filter.countryNames = this.filter.country?.map(id => this.countries?.find(country => country.id === id)?.name)
      .filter(name => !!name) // Filter out undefined/null values
      .join(', '); 
    }
    if(this.filter.telCompany){
      this.filter.telCompanyNames = this.filter.telCompany?.map(id => this.telCompanies?.find(company => company.id === id)?.name)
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
    this.filter= new SearchDeviceModel();
    this.onFilterChange.emit(this.filter);
  }

  
}
