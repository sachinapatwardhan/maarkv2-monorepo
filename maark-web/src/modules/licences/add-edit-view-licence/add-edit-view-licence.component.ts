import { Component, OnInit } from '@angular/core';
import { BaseEntityComponent } from '../../../shared/base-components/base-entity.component';
import {
  AddEditDeviceDto,
  MultiResponseDto,
  SingleResponseDto,
  TelCompanyInfoDto,
} from '@bugz-mono/shared-dtos';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  CountryApiService,
  GPSDevicesApiService,
  SimDetailsApiService,
  TelCompanyApiService,
} from '@bugz-mono/shared-services';
import { ACTION_MODE } from '../../../shared/common.enum';
import { Location } from '@angular/common';
import { CommonService } from '../../../services/common.service';
import { SnackbarService } from '../../../services/snackbar.service';
import { MatSelectChange } from '@angular/material/select';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { Tblgpsdevice } from '@bugz-mono/shared-database';
import { AccountsService } from '../../../services/account.service';

@Component({
  selector: 'app-add-edit-view-licence',
  templateUrl: './add-edit-view-licence.component.html',
  styleUrls: ['./add-edit-view-licence.component.scss'],
})
export class AddEditViewLicenceComponent
  extends BaseEntityComponent
  implements OnInit
{
  frmDevice!: FormGroup;
  datasource?: Tblgpsdevice;
  telCompanies?: TelCompanyInfoDto[] = [];
  deviceTypes?: any[] = [];
  deviceStatuses?: any[] = [];
  simDetails?: any[] = [];
  countries?: any[] = [];

  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly telCompanyService: TelCompanyApiService,
    private readonly countryService: CountryApiService,
    private readonly simDetailService: SimDetailsApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
    accountService: AccountsService
  ) {
    super(activatedRoute, accountService);
  }

  override ngOnInit(): void {
    this.initForms();
    this.getAllCountries();
    this.getAllCompanies();
    this.getAllTypes();
    this.getAllSims();
    this.getAllStatuses();
    if (this.id) {
      this.LoadData();
    }
  }
  async onCountryChange(event: MatSelectChange) {
    console.log('Selected Country ID:', event.value);
    // this.selectedCountyId=event.value;
  }
  async getAllCompanies() {
    this.telCompanyService.getAll().subscribe({
      next: (res) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('error', 'Error', res.message);
        }
        this.telCompanies = res.data?.result ?? [];
      },
      error: (err) => {
        this.dialogService.openAlertDialog('error', 'Error', err.message);
      },
    });
  }
  async getAllTypes() {
    this.devicesService.getDeviceTypes().subscribe({
      next: (res) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog(
            'error',
            'Error',
            res.message
          );
        }
        return (this.deviceTypes = res.data?.result ?? []);
      },
      error: (err) => {
        return this.dialogService.openAlertDialog(
          'error',
          'Error',
          err.message
        );
      },
    });
  }
  async getAllStatuses() {
    this.devicesService.getDeviceStatuses().subscribe({
      next: (res) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog(
            'error',
            'Error',
            res.message
          );
        }
        return (this.deviceStatuses = res.data?.result as string[]);
      },
      error: (err) => {
        return this.dialogService.openAlertDialog(
          'error',
          'Error',
          err.message
        );
      },
    });
  }
  async getAllCountries() {
    this.countryService.getAll().subscribe({
      next: (res) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog(
            'error',
            'Error',
            res.message
          );
        }
        return (this.countries = res.data?.result ?? []);
      },
      error: (err) => {
        return this.dialogService.openAlertDialog(
          'error',
          'Error',
          err.message
        );
      },
    });
  }
  async getAllSims() {
    this.simDetailService.getList().subscribe({
      next: (res: MultiResponseDto<any>) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog(
            'error',
            'Error',
            res.message
          );
        }
        return (this.simDetails = res.data?.result ?? []);
      },
      error: (err) => {
        return this.dialogService.openAlertDialog(
          'error',
          'Error',
          err.message
        );
      },
    });
  }

  async initForms() {
    this.frmDevice = this.fb.group({
      id: [''],
      imei: [
        '111111111111111',
        [Validators.required, Validators.pattern(/^\d{15}$/)],
      ],
      deviceId: [
        '11111111111111',
        [Validators.required, Validators.pattern(/^\d{12}$|^\d{14}$/)],
      ],
      type: ['MT05', [Validators.required]],
      version: ['Ver. 1.5'],
      countryId: [null, [Validators.required]],
      idSim: ['', [Validators.required]],
      status: ['Spoiled'],
      remark: ['check if gets created'],
    });
  }
  populateDeviceFormFromDatasource() {
    this.frmDevice.patchValue({
      id: this.datasource?.id,
      deviceId: this.datasource?.deviceId,
      imei: this.datasource?.imei,
      type: this.datasource?.type,
      version: this.datasource?.version,
      idSim: this.datasource?.simDetail?.id,
      remark: this.datasource?.remark,
      status: this.datasource?.status,
    });
  }
  async LoadData() {
    if (!this.id) {
      return;
    }
    this.devicesService.getOne({ id: this.id }).subscribe({
      next: (res) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning', 'Failure', res.message);
        }
        this.datasource = res.data?.result;
        console.log('datasource:', this.datasource);
        this.populateDeviceFormFromDatasource();
        // if(this.datasource?.country?.id){
        //   this.selectedCountyId= this.datasource?.country?.id;
        // }
      },
      error: (err) => {
        console.log(err);
        this.dialogService.openAlertDialog('error', 'Error', err.message);
      },
      complete: () => {
        this.snackbarService.showMessage('success', 'Device fetch completed.');
      },
    });
  }
  async onSubmit() {
    if (this.frmDevice.valid) {
      const deviceDto: AddEditDeviceDto = {
        id: this.frmDevice.value.id,
        imei: this.frmDevice.value.imei,
        deviceId: this.frmDevice.value.deviceId,
        type: this.frmDevice.value.type,
        // idSim: this.frmDevice.value.idSim,
        version: this.frmDevice.value.version,
        status: this.frmDevice.value.status,
        remark: this.frmDevice.value.remark,
      };
      switch (this.mode) {
        case ACTION_MODE.ADD:
          await this.createDevice(deviceDto);
          break;
        case ACTION_MODE.EDIT:
          await this.updateDevice(deviceDto);
          break;
      }
    }
  }
  async createDevice(deviceDto: AddEditDeviceDto) {
    console.log('DTO:', deviceDto);
    this.devicesService.createDevice(deviceDto).subscribe({
      next: (res: SingleResponseDto<any>) => {
        console.log('response:', res);
        if (!res.success) {
          this.dialogService.openAlertDialog(
            'warning',
            'Create Device failed',
            res.message
          );
          return;
        }
        console.log('create response:', res.data?.result);

        this.location.back();
      },
      error: (err) => {
        this.dialogService.openAlertDialog(
          'warning',
          'Create Device failed',
          err.message
        );
      },
    });
  }
  async updateDevice(deviceDto: AddEditDeviceDto) {
    this.devicesService.updateDevice(deviceDto).subscribe({
      next: (res: SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog(
            'warning',
            'Update Device failed',
            res.message
          );
          return;
        }
        console.log('update response:', res.data?.result);
        this.dialogService.openAlertDialog(
          'success',
          'Success',
          `updated device ${this.frmDevice.value.deviceId}`
        );
        // this.location.back();
      },
      error: (err) => {
        this.snackbarService.showMessage('info', 'Unable to update Device.');
      },
    });
  }
  async cancel() {
    await this.location.back();
  }

  async onReset() {
    await this.LoadData();
  }
}
