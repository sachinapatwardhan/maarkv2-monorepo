import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedServicesModule } from '@bugz-mono/shared-services';
import { DeviceMaterialModule } from './device-material.module';
import { DevicesComponent } from './devices.component';
import { ListDevicesComponent } from './list-devices/list-devices.component';
import { DevicesRoutingModule } from './devices-routing.module';
import { SearchDevicesComponent } from './search-devices/search-devices.component';
import { AddEditViewDeviceComponent } from './add-edit-view-device/add-edit-view-device.component';
import { ExcelImportDialogComponent } from './excel-import-dialog/excel-import-dialog';
@NgModule({
  declarations: [
    DevicesComponent,
    ListDevicesComponent,
    SearchDevicesComponent,
    AddEditViewDeviceComponent,
    ExcelImportDialogComponent
   
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule, 
    HttpClientModule,
    RouterModule,
    SharedModule,
    SharedServicesModule,
    DevicesRoutingModule,
    NgxMatSelectSearchModule,
     
  ],
  providers: [
    
  ],

})
export class DevicesModule { }
