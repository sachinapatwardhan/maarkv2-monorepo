import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AssignDeviceComponent } from './assign-device.component';
import { AssignDeviceMainComponent } from './assign-device-main/assign-device-main.component';

const routes: Routes = [
  {
    path: '',
    component: AssignDeviceComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'agent' },
      { path: 'agent', component: AssignDeviceMainComponent },
      { path: 'licence', pathMatch: 'full', redirectTo: 'agent' },
      { path: 'retailer', pathMatch: 'full', redirectTo: 'agent' },
      { path: 'distributor', pathMatch: 'full', redirectTo: 'agent' },
      { path: 'agent_retailer', pathMatch: 'full', redirectTo: 'agent' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AssignDeviceRoutingModule {}
