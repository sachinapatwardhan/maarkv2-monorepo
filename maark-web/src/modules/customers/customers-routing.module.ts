import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomersComponent } from './customers.component';
import { ListCustomersComponent } from './list-customers/list-customers.component';
import { AuthGuard } from '../../guards/auth.guard';

const routes: Routes = [
  {
    path: '', component: CustomersComponent, canActivate: [AuthGuard],
    children: [
      { path: 'list', component: ListCustomersComponent, canActivate: [AuthGuard] },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class CustomersRoutingModule { }
