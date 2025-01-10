import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { SearchUserModel } from '../../../models/search/search-user.model';
import { GPSDevicesApiService, SimDetailsApiService, TelCompanyApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchSimDetailModel } from '../../../models/search/search-sim-detail.model';

@Component({
  selector: 'app-search-sim-details',
  templateUrl: './search-sim-details.component.html',
  styleUrls: ['./search-sim-details.component.scss'],
})

export class SearchSimDetailsComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchSimDetailModel= new SearchSimDetailModel();
  @Output() onFilterChange = new EventEmitter<SearchUserModel>(); 

  statuses?: any[]=[];
  telCompanies?: any[]=[];
  
  constructor(
    private readonly gpsDevicesService : GPSDevicesApiService,
    private readonly telCompanyService : TelCompanyApiService,
    ){
    this.filter= new SearchSimDetailModel();
  }

  ngOnInit() {
    this.loadTelCompanies();
    this.loadStatuses();
  }
  
  async loadStatuses(){
    this.gpsDevicesService.getDeviceStatuses().subscribe({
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
        return this.telCompanies = res.data?.result?? [];
        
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
    this.onFilterChange.emit(this.filter);
   
  }

  triggerSearch(): void {
    this.filter.close=true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters(){
    this.filter= new SearchSimDetailModel();
    this.onFilterChange.emit(this.filter);
  }
 
}
