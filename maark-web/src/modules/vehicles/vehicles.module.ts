import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { VehiclesMaterialModule } from './vehicle-material.module';
import { VehiclesRoutingModule } from './vehicles-routing.module';
import { VehicleDetailComponent } from './vehicle-detail/vehicle-detail.component';
@NgModule({
  declarations: [
    VehiclesComponent,
    ListVehiclesComponent,
    SearchVehiclesComponent,
    VehicleDetailComponent,
    AddEditViewVehicleComponent
   
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    VehiclesMaterialModule,
    VehiclesRoutingModule,
    NgxMatSelectSearchModule,

  ],
  providers: [
    
  ],

})
export class VehiclesModule { }
