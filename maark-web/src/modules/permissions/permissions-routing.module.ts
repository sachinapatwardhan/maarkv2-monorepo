import { NgModule } from '@angular/core';
import { RolesComponent } from './roles.component';
import { RouterModule, Routes } from '@angular/router';
import { AddEditViewRoleComponent } from './add-edit-view-role/add-edit-view-role.component';
import { ListRolesComponent } from './list-roles/list-roles.component';


const routes: Routes = [
  {
    path: '', component: RolesComponent,
    children: [
      { path: 'list', component: ListRolesComponent },
      { path: 'add', component: AddEditViewRoleComponent },
      { path: 'edit/:id', component: AddEditViewRoleComponent, },
      { path: 'view/:id', component: AddEditViewRoleComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class RolesRoutingModule { }
