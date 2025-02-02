import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PermissionMaterialModule } from './permission-material.module';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { PermissionsRoutingModule } from './permissions-routing.module';
import { PermissionsComponent } from './permissions.component';
import { ListPermissionsComponent } from './list-permissions/list-permissions.component';
import { AddEditViewPermissionComponent } from './add-edit-view-permission/add-edit-view-permission.component';
import { SearchPermissionsComponent } from './search-permissions/search-permissions.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';


@NgModule({
  declarations: [
    PermissionsComponent,
    ListPermissionsComponent,
    AddEditViewPermissionComponent,
    SearchPermissionsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    PermissionsRoutingModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    PermissionMaterialModule,
    NgxMatSelectSearchModule,
  ],
  providers: [
    
  ],

})
export class PermissionsModule { }
