import { NgModule } from '@angular/core';

import { RouterModule, Routes } from '@angular/router';
import { ListEmailTemplatesComponent } from './list-email-templates/list-email-templates.component';
import { EmailTemplatesComponent } from './email-templates.component';
import { AddEditViewEmailTemplateComponent } from './add-edit-view-email-template/add-edit-view-email-template.component';



const routes: Routes = [
  {
    path: '', component: EmailTemplatesComponent,
    children: [
      { path: 'list', component: ListEmailTemplatesComponent },
      { path: 'add', component: AddEditViewEmailTemplateComponent },
      { path: 'edit', component: AddEditViewEmailTemplateComponent, },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class EmailTemplatesRoutingModule { }
