import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DistributorsComponent } from './distributors.component';
import { ListDistributorsComponent } from './list-distributors/list-distributors.component';


const routes: Routes = [
  {
    path: '', component: DistributorsComponent,
    children: [
      { path: 'list', component: ListDistributorsComponent },
      // { path: 'add', component: AddEditViewCustomerComponent },
      // { path: 'edit/:id', component: AddEditViewCustomerComponent, },
      // { path: 'view/:id', component: AddEditViewCustomerComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class DistributorsRoutingModule { }
