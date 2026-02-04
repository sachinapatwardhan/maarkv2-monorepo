import { Component, OnInit } from '@angular/core';

import { GPSDevicesApiService } from '@bugz-mono/shared-services';
import { AccountsService } from '../../../services/account.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SnackbarService } from 'maark-web/src/services/snackbar.service';
import { BaseEntityComponent } from 'maark-web/src/shared/base-components/base-entity.component';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedDialogService } from 'libs/shared-web-dialogs/src/lib/shared-dialog.service';
import { SingleResponseDto } from '@bugz-mono/shared-dtos';
import { Location } from '@angular/common';

@Component({
  selector: 'app-attach-sim',
  templateUrl: './attach-sim.component.html',
  styleUrls: ['./attach-sim.component.scss'],
})
export class AttachSimComponent extends BaseEntityComponent implements OnInit {
  title: string = 'ATTACH SIM';
  frmSimDetail!: FormGroup;

  constructor(
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly dialogService: SharedDialogService,
    accountService: AccountsService
  ) {
    super(activatedRoute, accountService);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.showContent =
      this.hasPermission('ATTACH-SIM.CREATE') ||
      this.hasPermission('ATTACH-SIM.UPDATE');

    console.log('Show Contents: ', this.showContent);
    this.addFlag = this.hasPermission('ATTACH-SIM.CREATE');
    this.editFlag = this.hasPermission('ATTACH-SIM.UPDATE');
    this.deleteFlag = this.hasPermission('ATTACH-SIM.DELETE');
    this.initForms();
  }

  async initForms() {
    this.frmSimDetail = this.fb.group({
      deviceId: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d{10,22}$/),
          Validators.minLength(10),
          Validators.maxLength(22),
        ],
      ],
      serialNum: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d{10,22}$/),
          Validators.minLength(10),
          Validators.maxLength(22),
        ],
      ],
    });
  }

  async LoadData() {}
  async onSubmit() {
    if (this.frmSimDetail.valid) {
      const deviceID = this.frmSimDetail.value.deviceId;
      const serialNum = this.frmSimDetail.value.serialNum;

      this.devicesService.AttachSIM(deviceID, serialNum).subscribe({
        next: (res: SingleResponseDto<any>) => {
          console.log('response:', res);
          if (!res.success) {
            return this.snackbarService.showMessage('error', res.message);
          }
          if (res.success) {
            return this.snackbarService.showMessage('success', res.message);
          }
        },
        error: (err) => {
          this.dialogService.openAlertDialog(
            'warning',
            'Assign SIM To device failed',
            err.message
          );
        },
        complete: () => {
          this.isLoading = false;
        },
      });
    }
  }
  async GetSimSerialByDeviceId() {
    console.log('input device: ', this.frmSimDetail.value.deviceId);
    this.isLoading = true;
    this.devicesService
      .GetSimSerialByDeviceId(this.frmSimDetail.value.deviceId)
      .subscribe({
        next: (res: any) => {
          console.log('response:', res);
          if (res.success) {
            const response = res.result[0];
            console.log('result: ', response);
            this.frmSimDetail.patchValue({
              serialNum: res.result[0]?.SerialNum,
            });
          }
        },
        error: (err) => {
          this.dialogService.openAlertDialog(
            'warning',
            'Create Device failed',
            err.message
          );
        },
        complete: () => {
          this.isLoading = false;
        },
      });
  }

  async cancel() {
    await this.location.back();
  }
  async onReset() {
    // await this.LoadData();
  }
}
