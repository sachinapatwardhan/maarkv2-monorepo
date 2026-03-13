import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AssignmentOperationsComponent } from './assignment-operations.component';
import { AssignmentsOverviewComponent } from './overview/assignments-overview.component';
import { AgentDevicesTabComponent } from './agent-devices-tab/agent-devices-tab.component';
import { AgentNetworkTabComponent } from './agent-network-tab/agent-network-tab.component';
import { RetailerActivationTabComponent } from './retailer-activation-tab/retailer-activation-tab.component';
import { DistributorTabComponent } from './distributor-tab/distributor-tab.component';
import { LicencesTabComponent } from './licences-tab/licences-tab.component';

const routes: Routes = [
  {
    path: '',
    component: AssignmentOperationsComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      { path: 'overview', component: AssignmentsOverviewComponent },
      { path: 'agent-devices', component: AgentDevicesTabComponent },
      { path: 'agent-network', component: AgentNetworkTabComponent },
      { path: 'retailer-activation', component: RetailerActivationTabComponent },
      { path: 'distributor', component: DistributorTabComponent },
      { path: 'licences', component: LicencesTabComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AssignmentOperationsRoutingModule {}
