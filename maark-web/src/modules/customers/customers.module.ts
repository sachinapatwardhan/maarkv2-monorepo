import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { CustomersMaterialModule } from './customer-material.module';
import { CustomersRoutingModule } from './customers-routing.module';
import { CustomersComponent } from './customers.component';
import { ListCustomersComponent } from './list-customers/list-customers.component';
import { SearchCustomersComponent } from './search-customer/search-customers.component';
import { AddEditViewCustomerComponent } from './add-edit-view-customer/add-edit-view-customer.component';
import { CustomerCardDetailComponent } from './customer-card-detail/customer-card-detail.component';

@NgModule({
  declarations: [
    CustomersComponent,
    ListCustomersComponent,
    SearchCustomersComponent,
    CustomerCardDetailComponent,
    AddEditViewCustomerComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    CustomersMaterialModule,
    CustomersRoutingModule,
    NgxMatSelectSearchModule,
  ],
  providers: [
  ],
})
export class CustomersModule { }

