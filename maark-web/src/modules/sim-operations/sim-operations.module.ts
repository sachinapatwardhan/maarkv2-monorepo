import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { provideNativeDateAdapter } from '@angular/material/core';
import { AttachSimComponent } from './attach-sim/attach-sim.component';
import { SimOperationsRoutingModule } from './sim-operations-routing.module';
import { SimOperationsComponent } from './sim-operations.component';
import { DetachSimComponent } from './detach-sim/detach-sim.component';
import { SimWarrantyComponent } from './sim-warranty/sim-warranty.component';

@NgModule({
  declarations: [
    SimOperationsComponent,
    AttachSimComponent,
    DetachSimComponent,
    SimWarrantyComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    SimOperationsRoutingModule,
    NgxMatSelectSearchModule,
  ],
  providers: [provideNativeDateAdapter()],
})
export class SimOperationsModule {}
