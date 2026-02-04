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
  selector: 'app-detach-sim',
  templateUrl: './detach-sim.component.html',
  styleUrls: ['./detach-sim.component.scss'],
})
export class DetachSimComponent extends BaseEntityComponent implements OnInit {
  title: string = 'DETACH SIM';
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
      this.hasPermission('DETACT-SIM.CREATE') ||
      this.hasPermission('DETACT-SIM.UPDATE');

    console.log('Show Contents: ', this.showContent);
    this.addFlag = this.hasPermission('DETACT-SIM.CREATE');
    this.editFlag = this.hasPermission('DETACT-SIM.UPDATE');
    this.deleteFlag = this.hasPermission('DETACT-SIM.DELETE');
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
    });
  }

  async LoadData() {}
  async onSubmit() {
    if (this.frmSimDetail.valid) {
      const deviceID = this.frmSimDetail.value.deviceId;
      this.devicesService.DetachSIM(deviceID).subscribe({
        next: (res: SingleResponseDto<any>) => {
          console.log('response:', res);
          if (!res.success) {
            return this.snackbarService.showMessage('error', res.message);
          }
          if (res.success) {
            this.frmSimDetail.patchValue({
              deviceId: '',
            });
            return this.snackbarService.showMessage('success', res.message);
          }
        },
        error: (err) => {
          this.dialogService.openAlertDialog(
            'warning',
            'Detach SIM from device failed',
            err.message
          );
        },
        complete: () => {
          this.isLoading = false;
        },
      });
    }
  }

  async getSimByDeviceId() {
    console.log('input device: ', this.frmSimDetail.value.deviceId);
    this.isLoading = true;
    this.devicesService
      .getSimByDeviceId(this.frmSimDetail.value.deviceId)
      .subscribe({
        next: (res: any) => {
          console.log('response:', res);
          if (res.success) {
            const response = res.result;
            return this.snackbarService.showMessage('success', res.message);
          } else {
            return this.snackbarService.showMessage('warning', res.message);
          }
        },
        error: (err) => {
          this.dialogService.openAlertDialog(
            'warning',
            'Locate SIM failed',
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
