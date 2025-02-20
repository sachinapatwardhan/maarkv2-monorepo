import { NgModule } from '@angular/core';
import { UsersComponent } from './users.component';
import { RouterModule, Routes } from '@angular/router';
import { AddEditViewUserComponent } from './add-edit-view-user/add-edit-view-user.component';
import { ListUsersComponent } from './list-users/list-users.component';


const routes: Routes = [
  {
    path: '', component: UsersComponent,
    children: [
      { path: 'list', component: ListUsersComponent },
      { path: 'add-user', component: AddEditViewUserComponent },
      { path: 'add-customer', component: AddEditViewUserComponent },
      { path: 'edit-user', component: AddEditViewUserComponent, },
      { path: 'edit-customer', component: AddEditViewUserComponent, },
      { path: 'change-password', component: AddEditViewUserComponent, },
      { path: 'reset-password', component: AddEditViewUserComponent, },
      { path: 'view', component: AddEditViewUserComponent,  },
      { path: 'profile', component: AddEditViewUserComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class UsersRoutingModule { }
