import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { CustomersRoutingModule } from './customers-routing.module';
import { CustomersComponent } from './customers.component';
import { ListCustomersComponent } from './list-customers/list-customers.component';
import { SearchCustomersComponent } from './search-customer/search-customers.component';
import { SharedMaterialModule } from '../../shared/shared-material.module';

@NgModule({
  declarations: [
    CustomersComponent,
    ListCustomersComponent,
    SearchCustomersComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    RouterModule,
    CustomersRoutingModule,
    SharedMaterialModule,
    SharedModule,
    SharedServicesModule,
    NgxMatSelectSearchModule,
  ],
  providers: [
  ],
})
export class CustomersModule { }

