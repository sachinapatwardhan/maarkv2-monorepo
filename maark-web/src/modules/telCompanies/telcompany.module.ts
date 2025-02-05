import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TelCompanyMaterialModule } from './telcompany-material.module';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { TelCompanyRoutingModule } from './telcompany-routing.module';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { TelCompanyComponent } from './telcompany.component';
import { ListTelCompanyComponent } from './list-telcompany/list-telcompany.component';
import { AddEditViewTelCompanyComponent } from './add-edit-view-telcompany/add-edit-view-telcompany.component';
import { SearchTelCompanyModel } from 'maark-web/src/models/search/search-telcompany.model';
import { SearchTelCompanyComponent } from './search-telcompany/search-telcompany.component';


@NgModule({
  declarations: [
    TelCompanyComponent,
    ListTelCompanyComponent,
    AddEditViewTelCompanyComponent,
    SearchTelCompanyComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    TelCompanyRoutingModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    TelCompanyMaterialModule,
    NgxMatSelectSearchModule,
  ],
  providers: [
    
  ],

})
export class TelCompanyModule { }
