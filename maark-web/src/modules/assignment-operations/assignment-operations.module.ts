import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AssignmentOperationsRoutingModule } from './assignment-operations-routing.module';
import { AssignmentOperationsMaterialModule } from './assignment-operations-material.module';
import { AssignmentOperationsComponent } from './assignment-operations.component';
import { AssignmentsOverviewComponent } from './overview/assignments-overview.component';
import { AgentDevicesTabComponent } from './agent-devices-tab/agent-devices-tab.component';
import { AgentNetworkTabComponent } from './agent-network-tab/agent-network-tab.component';
import { RetailerActivationTabComponent } from './retailer-activation-tab/retailer-activation-tab.component';
import { DistributorTabComponent } from './distributor-tab/distributor-tab.component';
import { LicencesTabComponent } from './licences-tab/licences-tab.component';

@NgModule({
  declarations: [
    AssignmentOperationsComponent,
    AssignmentsOverviewComponent,
    AgentDevicesTabComponent,
    AgentNetworkTabComponent,
    RetailerActivationTabComponent,
    DistributorTabComponent,
    LicencesTabComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
    AssignmentOperationsMaterialModule,
    AssignmentOperationsRoutingModule,
  ],
})
export class AssignmentOperationsModule {}
