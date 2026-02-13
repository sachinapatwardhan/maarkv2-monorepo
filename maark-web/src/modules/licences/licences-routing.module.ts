import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LicencesComponent } from './licences.component';
import { ListLicencesComponent } from './list-licences/list-licences.component';
import { AddEditViewLicenceComponent } from './add-edit-view-licence/add-edit-view-licence.component';
import { RenewLicencesComponent } from './renew-licences/renew-licences.component';

const routes: Routes = [
  {
    path: '',
    component: LicencesComponent,
    children: [
      { path: 'list', component: ListLicencesComponent },
      { path: 'edit/:id', component: RenewLicencesComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LicencesRoutingModule {}
