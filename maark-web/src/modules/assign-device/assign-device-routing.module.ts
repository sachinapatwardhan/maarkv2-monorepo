import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AssignDeviceMainComponent } from './assign-device-main/assign-device-main.component';
import { AssignDeviceComponent } from './assign-device.component';

const routes: Routes = [
  {
    path: '', component: AssignDeviceComponent,
    children: [
      { path: 'agent', component: AssignDeviceMainComponent },
      { path: 'licence', component: AssignDeviceMainComponent },
      { path: 'retailer', component: AssignDeviceMainComponent },
      { path: 'distributor', component: AssignDeviceMainComponent },
      { path: 'agent_retailer', component: AssignDeviceMainComponent },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class AssignDeviceRoutingModule { }
