import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AttachSimComponent } from './attach-sim/attach-sim.component';
import { SimOperationsComponent } from './sim-operations.component';
import { DetachSimComponent } from './detach-sim/detach-sim.component';

const routes: Routes = [
  {
    path: '',
    component: SimOperationsComponent,
    children: [
      { path: 'attach', component: AttachSimComponent },
      { path: 'detach', component: DetachSimComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SimOperationsRoutingModule {}
