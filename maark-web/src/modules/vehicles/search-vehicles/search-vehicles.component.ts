import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { GPSDevicesApiService, VehiclesApiService,} from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchVehicleModel } from '../../../models/search/search-vehicle.model';

@Component({
  selector: 'app-search-vehicles',
  templateUrl: './search-vehicles.component.html',
  styleUrls: ['./search-vehicles.component.scss'],
})
export class SearchVehiclesComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchVehicleModel= new SearchVehicleModel();
  @Output() onFilterChange = new EventEmitter<SearchVehicleModel>(); 

  vehicleTypes?:any[]=[];
  deviceTypes?:any[]=[];
 
  constructor(
    private readonly devicesService: GPSDevicesApiService,
    private readonly vehiclesService: VehiclesApiService,
    ){
    this.filter= new SearchVehicleModel();
  }

  ngOnInit() {
    this.loadDeviceTypes();
    this.loadVehicleTypes();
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
    this.onFilterChange.emit(this.filter);
   
  }

  triggerSearch(): void {
    this.filter.close=true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters(){
    this.filter= new SearchVehicleModel();
    this.onFilterChange.emit(this.filter);
  }

  
}
