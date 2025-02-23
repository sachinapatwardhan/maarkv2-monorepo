import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { AppInfoApiService, GPSDevicesApiService, VehicleGroupsApiService, VehiclesApiService,} from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchVehicleModel } from '../../../models/search/search-vehicle.model';
import { BaseSearchComponent } from '../../../shared/base-components/base-search.component';
import { AccountsService } from 'maark-web/src/services/account.service';

@Component({
  selector: 'app-search-vehicles',
  templateUrl: './search-vehicles.component.html',
  styleUrls: ['./search-vehicles.component.scss'],
})
export class SearchVehiclesComponent extends BaseSearchComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchVehicleModel= new SearchVehicleModel();
  @Output() onFilterChange = new EventEmitter<SearchVehicleModel>(); 

  vehicleTypes?:any[]=[];
  deviceTypes?:any[]=[];
  apps?:any[]=[];
  vehicleGroups?:any[]=[];
  
  constructor(
    private readonly devicesService: GPSDevicesApiService,
    private readonly vehiclesService: VehiclesApiService,
    private readonly appService: AppInfoApiService,
    private readonly vehicleGroupService: VehicleGroupsApiService,
    accountService: AccountsService
    ){
      super(accountService);
    this.filter= new SearchVehicleModel();
  }

  ngOnInit() {
    this.loadApps();
    this.loadDeviceTypes();
    this.loadVehicleTypes();
    this.loadVehicleGroups();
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
  async loadVehicleGroups(){
    this.vehicleGroupService.getList().subscribe({
      next: (res) => {
        // console.log('apps response:',res);
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.vehicleGroups = res.data?.result ?? [];
      }, 
      error: (err) => {
        return this._snackBar.open('Unable to get vehicle groups.', "API Error");
      }
    });
  }
  async loadDeviceTypes(){
    this.devicesService.getDeviceTypes().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.deviceTypes = res.data?.result?? [];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get device types.', "API Error");
      }
    });
  }
  async loadVehicleTypes(){
    this.vehiclesService.getVehicleTypes().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.vehicleTypes = res.data?.result?? [];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get vehicle types.', "API Error");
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
    if(this.filter.vehicleGroup){
      this.filter.vehicleGroups = this.filter.vehicleGroup?.map(id => this.vehicleGroups?.find(group => group.id === id)?.name)
      .filter(name => !!name) // Filter out undefined/null values
      .join(', '); 
    }
    if(this.filter.app){
      this.filter.appNames = this.filter.app?.map(id => this.apps?.find(app => app.id === id)?.name)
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
    this.filter= new SearchVehicleModel();
    this.filter.close=false;
    this.onFilterChange.emit(this.filter);
  }
  dateRangeChange(type:string, event: any) {
    console.log(`date range ${type} : ${event.value}`, );
    if (type==='start') {
      this.filter.startDate =event.value;
    }
    if (type==='end') {
      this.filter.endDate =event.value;
    }
    // console.log('filter:', this.filter);
    this.onFilterChange.emit(this.filter);
  }

  
}
