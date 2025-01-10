import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomersComponent } from './customers.component';
import { ListCustomersComponent } from './list-customers/list-customers.component';
import { AddEditViewCustomerComponent } from './add-edit-view-customer/add-edit-view-customer.component';

const routes: Routes = [
  {
    path: '', component: CustomersComponent,
    children: [
      { path: 'list', component: ListCustomersComponent },
      { path: 'add', component: AddEditViewCustomerComponent },
      { path: 'edit/:id', component: AddEditViewCustomerComponent, },
      { path: 'view/:id', component: AddEditViewCustomerComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class CustomersRoutingModule { }
