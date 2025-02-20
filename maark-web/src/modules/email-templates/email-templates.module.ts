import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { EmailTemplatesRoutingModule } from './email-templates-routing.module';
import { EmailTemplatesComponent } from './email-templates.component';
import { ListEmailTemplatesComponent } from './list-email-templates/list-email-templates.component';
import { AddEditViewEmailTemplateComponent } from './add-edit-view-email-template/add-edit-view-email-template.component';
import { SearchEmailTemplatesComponent } from './search-email-templates/search-email-templates.component';
import { EmailTemplateMaterialModule } from './email-templates-material.module';

@NgModule({
  declarations: [
    EmailTemplatesComponent,
    ListEmailTemplatesComponent,
    AddEditViewEmailTemplateComponent,
    SearchEmailTemplatesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    EmailTemplateMaterialModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    EmailTemplatesRoutingModule,
    NgxMatSelectSearchModule,

    
  ],
  providers: [
    
  ],

})
export class EmailTemplatesModule { }
