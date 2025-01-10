import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { AppInfoMaterialModule } from './app-info-material.module';
import { AppInfoComponent } from './app-info.component';
import { ListAppInfoComponent } from './list-app-info/list-app-info.component';
import { AddEditViewAppInfoComponent } from './add-edit-view-app-info/add-edit-view-app-info.component';
import { AppInfoRoutingModule } from './app-info-routing.module';
@NgModule({
  declarations: [
    AppInfoComponent,
    ListAppInfoComponent,
    AddEditViewAppInfoComponent
   
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    AppInfoMaterialModule,
    AppInfoRoutingModule,
    NgxMatSelectSearchModule,
     
  ],
  providers: [
    
  ],

})
export class AppInfoModule { }
