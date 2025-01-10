import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LicencesComponent } from './licences.component';
import { ListLicencesComponent } from './list-licences/list-licences.component';
import { AddEditViewLicenceComponent } from './add-edit-view-licence/add-edit-view-licence.component';

const routes: Routes = [
  {
    path: '', component: LicencesComponent,
    children: [
      { path: 'list', component: ListLicencesComponent },
      { path: 'add', component: AddEditViewLicenceComponent },
      { path: 'edit/:id', component: AddEditViewLicenceComponent, },
      { path: 'view/:id', component: AddEditViewLicenceComponent,  },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class LicencesRoutingModule { }
