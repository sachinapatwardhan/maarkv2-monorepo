import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { SimDetailsComponent } from './sim-details.component';
import { ListSimDetailsComponent } from './list-sim-details/list-sim-details.component';
import { SearchSimDetailsComponent } from './search-sim-details/search-sim-details.component';
import { AddEditViewSimDetailComponent } from './add-edit-view-sim-detail/add-edit-view-sim-detail.component';
import { SimDetailsMaterialModule } from './sim-details-material.module';
import { SimDetailsRoutingModule } from './sim-details-routing.module';

@NgModule({
  declarations: [
    SimDetailsComponent,
    ListSimDetailsComponent,
    SearchSimDetailsComponent,
    AddEditViewSimDetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    SimDetailsMaterialModule,
    SimDetailsRoutingModule,
    NgxMatSelectSearchModule,

  ],
  providers: [
    
  ],

})
export class SimDetailsModule { }
