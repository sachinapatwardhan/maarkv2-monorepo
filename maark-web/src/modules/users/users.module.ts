import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UserMaterialModule } from './user-material.module';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { ListUsersComponent } from './list-users/list-users.component';
import { UsersRoutingModule } from './users-routing.module';
import { RouterModule } from '@angular/router';
import { AddEditViewUserComponent } from './add-edit-view-user/add-edit-view-user.component';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { UsersComponent } from './users.component';
import { SearchUsersComponent } from './search-users/search-users.component';

@NgModule({
  declarations: [
    UsersComponent,
    ListUsersComponent,
    AddEditViewUserComponent,
    SearchUsersComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    UsersRoutingModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    UserMaterialModule,
    NgxMatSelectSearchModule,

    
  ],
  providers: [
    
  ],

})
export class UsersModule { }
