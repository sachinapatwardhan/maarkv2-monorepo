import { NgModule } from '@angular/core';
import { DevicesComponent } from './devices.component';
import { RouterModule, Routes } from '@angular/router';
import { ListDevicesComponent } from './list-devices/list-devices.component';
import { AddEditViewDeviceComponent } from './add-edit-view-device/add-edit-view-device.component';

const routes: Routes = [
  {
    path: '', component: DevicesComponent,
    children: [
      { path: 'list', component: ListDevicesComponent },
      { path: 'add', component: AddEditViewDeviceComponent },
      { path: 'edit/:id', component: AddEditViewDeviceComponent, },
      { path: 'view/:id', component: AddEditViewDeviceComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class DevicesRoutingModule { }
