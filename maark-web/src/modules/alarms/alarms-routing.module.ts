import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AlarmsComponent } from './alarms.component';
import { ListAlarmsComponent } from './list-alarms/list-alarms.component';

const routes: Routes = [
  {
    path: '', component: AlarmsComponent,
    children: [
            { path: 'list', component: ListAlarmsComponent },
          ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class AlarmsRoutingModule { }
