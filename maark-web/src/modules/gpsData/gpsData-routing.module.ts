import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GpsDataComponent } from './gpsData.component';
import { ListGpsDataComponent } from './list-gpsData/list-gpsData.component';

const routes: Routes = [
  {
    path: '', component: GpsDataComponent,
    children: [
      { path: 'list', component: ListGpsDataComponent },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class GpsDataRoutingModule { }
