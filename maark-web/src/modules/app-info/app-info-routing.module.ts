import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppInfoComponent } from './app-info.component';
import { ListAppInfoComponent } from './list-app-info/list-app-info.component';
import { AddEditViewAppInfoComponent } from './add-edit-view-app-info/add-edit-view-app-info.component';


const routes: Routes = [
  {
    path: '', component: AppInfoComponent,
    children: [
      { path: 'list', component: ListAppInfoComponent },
      { path: 'add', component: AddEditViewAppInfoComponent },
      { path: 'edit/:id', component: AddEditViewAppInfoComponent, },
      { path: 'view/:id', component: AddEditViewAppInfoComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class AppInfoRoutingModule { }
