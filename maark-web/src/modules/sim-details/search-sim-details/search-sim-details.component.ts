import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { SearchUserModel } from '../../../models/search/search-user.model';
import { AppInfoApiService, TelCompanyApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchSimDetailModel } from '../../../models/search/search-sim-detail.model';
import { BaseSearchComponent } from 'maark-web/src/shared/base-components/base-search.component';
import { AccountsService } from '../../../services/account.service';
import { CommonService } from '../../../services/common.service';

@Component({
  selector: 'app-search-sim-details',
  templateUrl: './search-sim-details.component.html',
  styleUrls: ['./search-sim-details.component.scss'],
})

export class SearchSimDetailsComponent extends BaseSearchComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchSimDetailModel= new SearchSimDetailModel();
  @Output() onFilterChange = new EventEmitter<SearchUserModel>(); 

  statuses?: any[]=[];
  telCompanies?: any[]=[];
  apps?:any[]=[];

  constructor(
    private readonly telCompanyService : TelCompanyApiService,
    private readonly appService: AppInfoApiService,
    private readonly commonService: CommonService,
    accountService: AccountsService
    ){
      super(accountService);
    this.filter= new SearchSimDetailModel();
  }
  ngOnInit() {
    this.loadApps(); 
    this.loadTelCompanies();
    this.statuses= this.commonService.getSimStatuses();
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
    if(this.filter.app){
      this.filter.appNames = this.filter.app?.map(id => this.apps?.find(app => app.id === id)?.name)
      .filter(name => !!name) // Filter out undefined/null values
      .join(', '); 
    }
    if(this.filter.telCompany){
      this.filter.telCompanyNames = this.filter.telCompany?.map(id => this.telCompanies?.find(company => company.id === id)?.name)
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
    this.filter= new SearchSimDetailModel();
    this.onFilterChange.emit(this.filter);
  }

}
