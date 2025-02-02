import { NgModule } from '@angular/core';
import { PermissionsComponent } from './permissions.component';
import { RouterModule, Routes } from '@angular/router';
import { AddEditViewPermissionComponent } from './add-edit-view-permission/add-edit-view-permission.component';
import { ListPermissionsComponent } from './list-permissions/list-permissions.component';


const routes: Routes = [
  {
    path: '', component: PermissionsComponent,
    children: [
      { path: 'list', component: ListPermissionsComponent },
      { path: 'add', component: AddEditViewPermissionComponent },
      { path: 'edit/:id', component: AddEditViewPermissionComponent, },
      { path: 'view/:id', component: AddEditViewPermissionComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class PermissionsRoutingModule { }
