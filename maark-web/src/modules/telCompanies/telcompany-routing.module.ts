import { NgModule } from '@angular/core';

import { RouterModule, Routes } from '@angular/router';
import { TelCompanyComponent } from './telcompany.component';
import { ListTelCompanyComponent } from './list-telcompany/list-telcompany.component';
import { AddEditViewTelCompanyComponent } from './add-edit-view-telcompany/add-edit-view-telcompany.component';


const routes: Routes = [
  {
    path: '', component: TelCompanyComponent,
    children: [
      { path: 'list', component: ListTelCompanyComponent },
      { path: 'add', component: AddEditViewTelCompanyComponent },
      { path: 'edit/:id', component: AddEditViewTelCompanyComponent, },
      { path: 'view/:id', component: AddEditViewTelCompanyComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class TelCompanyRoutingModule { }
