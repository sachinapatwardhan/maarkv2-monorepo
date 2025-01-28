import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { SearchGpsDataModel } from '../../../models/search/search-gps-data.model';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-search-gps-data',
  templateUrl: './search-gpsData.component.html',
  styleUrls: ['./search-gpsData.component.scss'],
})

export class SearchGpsDataComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchGpsDataModel= new SearchGpsDataModel();
  @Output() onFilterChange = new EventEmitter<SearchGpsDataModel>(); 
  
  constructor(){
    this.filter= new SearchGpsDataModel();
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
    this.filter= new SearchGpsDataModel();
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
