import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AdminComponent } from './admin.component';


const routes: Routes = [
  {
    path: '', component: AdminComponent,
    // children: [
    //   { path: 'list', component: ListAppInfoComponent, canActivate: [AuthGuard], },
    //   { path: 'add', component: AddEditViewAppInfoComponent },
    //   { path: 'edit/:id', component: AddEditViewAppInfoComponent, },
    //   { path: 'view/:id', component: AddEditViewAppInfoComponent,  },
    // ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class AdminRoutingModule { }
