import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { AssignDeviceMaterialModule } from './assign-device-material.module';
import { provideNativeDateAdapter } from '@angular/material/core';
import { AssignDeviceComponent } from './assign-device.component';
import { AssignDeviceMainComponent } from './assign-device-main/assign-device-main.component';
import { SearchAssignDevicesComponent } from './search-assign-devices/search-assign-devices.component';
import { AssignDeviceRoutingModule } from './assign-device-routing.module';
import { AssignDeviceExcelImportDialogComponent } from './assign-device-import-dialog/assign-device-import-dialog';

@NgModule({
  declarations: [
    AssignDeviceComponent,
    AssignDeviceMainComponent,
    SearchAssignDevicesComponent,
    AssignDeviceExcelImportDialogComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    AssignDeviceMaterialModule,
    AssignDeviceRoutingModule
  ],
  providers: [
    provideNativeDateAdapter()
  ],

})
export class AssignDeviceModule { }
