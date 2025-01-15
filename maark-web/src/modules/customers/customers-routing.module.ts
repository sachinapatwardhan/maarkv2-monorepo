import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomersComponent } from './customers.component';
import { ListCustomersComponent } from './list-customers/list-customers.component';
import { AddEditViewCustomerComponent } from './add-edit-view-customer/add-edit-view-customer.component';
import { AuthGuard } from '../../guards/auth.guard';

const routes: Routes = [
  {
    path: '', component: CustomersComponent, canActivate: [AuthGuard],
    children: [
      { path: 'list', component: ListCustomersComponent, canActivate: [AuthGuard] },
      { path: 'add', component: AddEditViewCustomerComponent , canActivate: [AuthGuard]},
      { path: 'edit/:id', component: AddEditViewCustomerComponent, canActivate: [AuthGuard]},
      { path: 'view/:id', component: AddEditViewCustomerComponent, canActivate: [AuthGuard]},
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class CustomersRoutingModule { }
