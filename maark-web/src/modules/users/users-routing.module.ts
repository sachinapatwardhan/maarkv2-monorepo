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
      { path: 'add', component: AddEditViewUserComponent },
      { path: 'edit/:id', component: AddEditViewUserComponent, },
      { path: 'view/:id', component: AddEditViewUserComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class UsersRoutingModule { }
