import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VehiclesComponent } from './vehicles.component';
import { ListVehiclesComponent } from './list-vehicles/list-vehicles.component';
import { AddEditViewVehicleComponent } from './add-edit-view-vehicle/add-edit-view-vehicle.component';

const routes: Routes = [
  {
    path: '', component: VehiclesComponent,
    children: [
      { path: 'list', component: ListVehiclesComponent },
      { path: 'add-generalinfo', component: AddEditViewVehicleComponent },
      { path: 'edit-generalinfo', component: AddEditViewVehicleComponent, },
      { path: 'edit-detailinfo', component: AddEditViewVehicleComponent, },
      { path: 'view-location', component: AddEditViewVehicleComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class VehiclesRoutingModule { }
