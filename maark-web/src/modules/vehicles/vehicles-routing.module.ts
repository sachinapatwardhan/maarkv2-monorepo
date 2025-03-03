import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VehiclesComponent } from './vehicles.component';
import { ListVehiclesComponent } from './list-vehicles/list-vehicles.component';
import { AddEditViewVehicleComponent } from './add-edit-view-vehicle/add-edit-view-vehicle.component';
import { ViewLocationComponent } from './view-location/view-location.component';
import { EditVehicleDetailComponent } from './edit-vehicle-detail/edit-vehicle-detail.component';
import { EditVehicleRenewalComponent } from './edit-vehicle-renewal/edit-vehicle-renewal.component';


const routes: Routes = [
  {
    path: '', component: VehiclesComponent,
    children: [
      { path: 'list', component: ListVehiclesComponent },
      { path: 'add-generalinfo', component: AddEditViewVehicleComponent },
      { path: 'edit-generalinfo', component: AddEditViewVehicleComponent, },
      { path: 'edit-detailinfo', component: EditVehicleDetailComponent, },
      { path: 'view-location', component: ViewLocationComponent,  },
      { path: 'edit-renewal', component: EditVehicleRenewalComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class VehiclesRoutingModule { }
