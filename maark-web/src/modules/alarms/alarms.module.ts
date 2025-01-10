import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { AlarmDetailComponent } from './alarm-detail/alarm-detail.component';
import { AlarmsComponent } from './alarms.component';
import { ListAlarmsComponent } from './list-alarms/list-alarms.component';
import { AlarmsMaterialModule } from './alarm-material.module';
import { AlarmsRoutingModule } from './alarms-routing.module';
import { SearchAlarmsComponent } from './search-alarm/search-alarms.component';
import { provideNativeDateAdapter } from '@angular/material/core';

@NgModule({
  declarations: [
    AlarmsComponent,
    ListAlarmsComponent,
    SearchAlarmsComponent,
    AlarmDetailComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    AlarmsMaterialModule,
    AlarmsRoutingModule,
    NgxMatSelectSearchModule,
  ],
  providers: [
    provideNativeDateAdapter()
  ],
})
export class AlarmsModule { }

