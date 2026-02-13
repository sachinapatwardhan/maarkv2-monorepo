import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { LicencesComponent } from './licences.component';
import { ListLicencesComponent } from './list-licences/list-licences.component';
import { SearchLicencesComponent } from './search-licences/search-licences.component';
import { AddEditViewLicenceComponent } from './add-edit-view-licence/add-edit-view-licence.component';
import { LicencesRoutingModule } from './licences-routing.module';
import { LicenceMaterialModule } from './licence-material.module';
import { RenewLicencesDialogComponent } from './renew-licences-dialog/renew-licences-dialog';
import { RenewLicencesComponent } from './renew-licences/renew-licences.component';

@NgModule({
  declarations: [
    LicencesComponent,
    ListLicencesComponent,
    SearchLicencesComponent,
    RenewLicencesComponent,
    AddEditViewLicenceComponent,
    RenewLicencesDialogComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    LicenceMaterialModule,
    LicencesRoutingModule,
    NgxMatSelectSearchModule,
  ],
  providers: [],
})
export class LicencesModule {}
