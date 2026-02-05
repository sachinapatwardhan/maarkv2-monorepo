import { Component, OnInit } from '@angular/core';

import {
  GPSDevicesApiService,
  SimDetailsApiService,
} from '@bugz-mono/shared-services';
import { AccountsService } from '../../../services/account.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SnackbarService } from 'maark-web/src/services/snackbar.service';
import { BaseEntityComponent } from 'maark-web/src/shared/base-components/base-entity.component';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { SharedDialogService } from 'libs/shared-web-dialogs/src/lib/shared-dialog.service';
import {
  SimWarrantyReplaceDto,
  SingleResponseDto,
} from '@bugz-mono/shared-dtos';
import { Location } from '@angular/common';

export const simNotSameValidator: ValidatorFn = (
  form: AbstractControl
): ValidationErrors | null => {
  const oldCtrl = form.get('oldSIM');
  const newCtrl = form.get('newSIM');

  if (!oldCtrl || !newCtrl) return null;

  if (oldCtrl.value && newCtrl.value && oldCtrl.value === newCtrl.value) {
    newCtrl.setErrors({ simMatch: true });
    return { simMatch: true };
  }

  // cleanup
  if (newCtrl.hasError('simMatch')) {
    const errors = { ...newCtrl.errors };
    delete errors['simMatch'];
    newCtrl.setErrors(Object.keys(errors).length ? errors : null);
  }

  return null;
};

@Component({
  selector: 'app-sim-warranty',
  templateUrl: './sim-warranty.component.html',
  styleUrls: ['./sim-warranty.component.scss'],
})
export class SimWarrantyComponent
  extends BaseEntityComponent
  implements OnInit
{
  title: string = 'SIM WARRANTY';
  frmSimDetail!: FormGroup;
  oldSimRemark: string = '';
  newSimRemark: string = '';

  constructor(
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly simDetailService: SimDetailsApiService,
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
    this.frmSimDetail = this.fb.group(
      {
        newSIM: [
          '89601613090261623341',
          [
            Validators.required,
            Validators.pattern(/^\d{10,22}$/),
            Validators.minLength(10),
            Validators.maxLength(22),
          ],
        ],
        oldSIM: [
          '89601613090261623465',
          [
            Validators.required,
            Validators.pattern(/^\d{10,22}$/),
            Validators.minLength(10),
            Validators.maxLength(22),
          ],
        ],
      },
      {
        validators: simNotSameValidator,
      }
    );
  }

  async LoadData() {}
  async onSubmit() {
    if (this.frmSimDetail.valid) {
      const dto: SimWarrantyReplaceDto = {
        newSim: this.frmSimDetail.value.newSIM,
        oldSim: this.frmSimDetail.value.oldSIM,
      };

      this.simDetailService.replaceSimWarranty(dto).subscribe({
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
            'Replace SIM Warranty failed',
            err.message
          );
        },
        complete: () => {
          this.isLoading = false;
        },
      });
    }
  }
  async GetSimBySerialNum(controlName: 'oldSIM' | 'newSIM') {
    const serialNum =
      controlName == 'oldSIM'
        ? this.frmSimDetail.value.oldSIM
        : this.frmSimDetail.value.newSIM;

    console.log('serial number: ', serialNum);
    this.isLoading = true;
    this.simDetailService.getOneBySerial(serialNum).subscribe({
      next: (res: any) => {
        console.log('response:', res);
        if (controlName == 'oldSIM') {
          this.oldSimRemark = res.message;
          if (res.data?.result) {
            this.oldSimRemark += `\n ${res.data?.result.telCo.name}  ${res.data?.result.phoneNum} `;
          }
        }
        if (controlName == 'newSIM') {
          this.newSimRemark = res.message;
          if (res.data?.result) {
            this.newSimRemark += `\n ${res.data?.result.telCo.name}  ${res.data?.result.phoneNum} `;
          }
        }
      },
      error: (err) => {
        this.dialogService.openAlertDialog(
          'warning',
          'Search SIM failed',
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
