import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { SearchUserModel } from '../../../models/search/search-user.model';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { AppInfoApiService, CountryApiService, GPSDevicesApiService, RolesApiService, TelCompanyApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchDeviceModel } from '../../../models/search/search-device.model';
import { CountryInfoDto, TelCompanyInfoDto } from '@bugz-mono/shared-dtos';
import { compare } from 'bcryptjs';
import { SearchAssignDeviceModel } from '../../../models/search/search-assign-device.model';

@Component({
  selector: 'app-search-assign-devices',
  templateUrl: './search-assign-devices.component.html',
  styleUrls: ['./search-assign-devices.component.scss'],
})

export class SearchAssignDevicesComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchAssignDeviceModel= new SearchAssignDeviceModel();
  @Output() onFilterChange = new EventEmitter<SearchAssignDeviceModel>(); 

  appNames?:any[];
  types?:any[]=[];
  telCompanies?:TelCompanyInfoDto[]=[];
  

  constructor(
    private readonly devicesService: GPSDevicesApiService,
    private readonly telCompanyService : TelCompanyApiService,
    private readonly appInfoService: AppInfoApiService,){
    this.filter= new SearchDeviceModel();
  }

  ngOnInit() {
    this.loadAppNames();
    this.loadTypes();
    this.loadTelCompanies();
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
  async loadAppNames(){
    this.appInfoService.getList().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.appNames = res.data?.result?? [];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get types.', "API Error");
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
  
  onItemSelect(item: any) {
    console.log(item);
  }

  onSelectAll(items: any) {
    console.log(items);
  }
  
  onModelChange(): void {
    this.filter.close=false;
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
