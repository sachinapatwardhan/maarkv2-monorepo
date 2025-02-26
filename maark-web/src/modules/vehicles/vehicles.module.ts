import { NgModule } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { VehiclesComponent } from './vehicles.component';
import { ListVehiclesComponent } from './list-vehicles/list-vehicles.component';
import { SearchVehiclesComponent } from './search-vehicles/search-vehicles.component';
import { AddEditViewVehicleComponent } from './add-edit-view-vehicle/add-edit-view-vehicle.component';
import { VehiclesRoutingModule } from './vehicles-routing.module';
import { provideNativeDateAdapter } from '@angular/material/core';
import { SharedMaterialModule } from 'maark-web/src/shared/shared-material.module';
@NgModule({
  declarations: [
    VehiclesComponent,
    ListVehiclesComponent,
    SearchVehiclesComponent,
    AddEditViewVehicleComponent
   
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedMaterialModule,
    SharedServicesModule,
    VehiclesRoutingModule,
    NgxMatSelectSearchModule,
    AsyncPipe,

  ],
  providers: [
    provideNativeDateAdapter()
  ],

})
export class VehiclesModule { }
