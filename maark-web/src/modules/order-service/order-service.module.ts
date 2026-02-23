import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { provideNativeDateAdapter } from '@angular/material/core';
import { OrderServiceRoutingModule } from './order-service-routing.module';
import { OrderServiceComponent } from './order-service.component';
import { ListOrderServiceComponent } from './list-order-service/list-order-service.component';
import { SearchOrderServiceComponent } from './search-order-service/search-order-service.component';

@NgModule({
  declarations: [
    OrderServiceComponent,
    ListOrderServiceComponent,
    SearchOrderServiceComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    // GpsDataMaterialModule,
    OrderServiceRoutingModule,
  ],
  providers: [provideNativeDateAdapter()],
})
export class OrderServiceModule {}
