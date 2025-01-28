import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { GpsDataMaterialModule } from './gpsData-material.module';
import { GpsDataComponent } from './gpsData.component';
import { ListGpsDataComponent } from './list-gpsData/list-gpsData.component';
import { SearchGpsDataComponent } from './search-gpsData/search-gpsData.component';
import { GpsDataRoutingModule } from './gpsData-routing.module';
import { provideNativeDateAdapter } from '@angular/material/core';

@NgModule({
  declarations: [
    GpsDataComponent,
    ListGpsDataComponent,
    SearchGpsDataComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    GpsDataMaterialModule,
    GpsDataRoutingModule
  ],
  providers: [
    provideNativeDateAdapter()
  ],

})
export class GpsDataModule { }
