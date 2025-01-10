import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { DistributorsMaterialModule } from './distributor-material.module';
import { DistributorsRoutingModule } from './distributors-routing.module';
import { DistributorsComponent } from './distributors.component';
import { ListDistributorsComponent } from './list-distributors/list-distributors.component';
import { SearchDistributorsComponent } from './search-distributor/search-distributors.component';

@NgModule({
  declarations: [
    DistributorsComponent,
    ListDistributorsComponent,
    SearchDistributorsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    DistributorsMaterialModule,
    DistributorsRoutingModule,
    NgxMatSelectSearchModule,
  ],
  providers: [
  ],
})
export class DistributorsModule { }

