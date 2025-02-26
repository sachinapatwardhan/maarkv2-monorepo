import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListEmailTemplatesComponent } from './list-email-templates/list-email-templates.component';
import { EmailTemplatesComponent } from './email-templates.component';




const routes: Routes = [
  {
    path: '', component: EmailTemplatesComponent,
    children: [
      { path: 'list', component: ListEmailTemplatesComponent },

    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class EmailTemplatesRoutingModule { }
