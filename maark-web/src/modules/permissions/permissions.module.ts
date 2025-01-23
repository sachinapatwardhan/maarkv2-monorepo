import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RoleMaterialModule } from './role-material.module';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RolesRoutingModule } from './roles-routing.module';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { RolesComponent } from './roles.component';
import { ListRolesComponent } from './list-roles/list-roles.component';
import { AddEditViewRoleComponent } from './add-edit-view-role/add-edit-view-role.component';
import { SearchRolesComponent } from './search-roles/search-roles.component';

@NgModule({
  declarations: [
    RolesComponent,
    ListRolesComponent,
    AddEditViewRoleComponent,
    SearchRolesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RolesRoutingModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    RoleMaterialModule,
    NgxMatSelectSearchModule,
  ],
  providers: [
    
  ],

})
export class RolesModule { }
