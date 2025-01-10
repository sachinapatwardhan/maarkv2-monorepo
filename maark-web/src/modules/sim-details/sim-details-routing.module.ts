import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SimDetailsComponent } from './sim-details.component';
import { ListSimDetailsComponent } from './list-sim-details/list-sim-details.component';
import { AddEditViewSimDetailComponent } from './add-edit-view-sim-detail/add-edit-view-sim-detail.component';

const routes: Routes = [
  {
    path: '', component: SimDetailsComponent,
    children: [
      { path: 'list', component: ListSimDetailsComponent },
      { path: 'add', component: AddEditViewSimDetailComponent },
      { path: 'edit/:id', component: AddEditViewSimDetailComponent, },
      { path: 'view/:id', component: AddEditViewSimDetailComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class SimDetailsRoutingModule { }
