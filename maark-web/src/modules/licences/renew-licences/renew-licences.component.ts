import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  AppInfoApiService,
  BillingsApiService,
  GPSDevicesApiService,
  SimDetailsApiService,
  VehiclesApiService,
} from '@bugz-mono/shared-services';
import { SharedDialogService } from '@bugz-mono/shared-web-dialogs';
import { AccountsService } from 'maark-web/src/services/account.service';
import { CommonService } from 'maark-web/src/services/common.service';
import { SnackbarService } from 'maark-web/src/services/snackbar.service';
import { BaseEntityListComponent } from 'maark-web/src/shared/base-components/base-entity-list.component';
import { BaseEntityComponent } from 'maark-web/src/shared/base-components/base-entity.component';
import { Location } from '@angular/common';
import { ACTION_MODE, DISPLAY_MODE } from 'maark-web/src/shared/common.enum';
import { MatSidenav } from '@angular/material/sidenav';
import { MatPaginator } from '@angular/material/paginator';
import { MatExpansionPanel } from '@angular/material/expansion';
import { BreakpointObserver } from '@angular/cdk/layout';
import {
  RenewLicenceProductDto,
  RenewLicenceRequestDto,
  SendRenewEmailDto,
  SingleResponseDto,
} from '@bugz-mono/shared-dtos';

@Component({
  selector: 'app-renew-licences',
  templateUrl: './renew-licences.component.html',
  styleUrl: './renew-licences.component.scss',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class RenewLicencesComponent
  extends BaseEntityListComponent<any>
  implements OnInit
{
  ACTION_MODE = ACTION_MODE;
  DISPLAY_MODE = DISPLAY_MODE;
  @ViewChild('drawer') drawer!: MatSidenav;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('panelSearch') panel: MatExpansionPanel | undefined;
  frmRenew!: FormGroup;

  idUser: number = 0;
  expiredLicences: any[] = [];
  selectedCount = 0;
  renewUser: any = null;
  constructor(
    breakpointObserver: BreakpointObserver,
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly vehiclesApiService: VehiclesApiService,
    private readonly billingsApiService: BillingsApiService,
    private readonly simDetailService: SimDetailsApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
    accountService: AccountsService
  ) {
    super(breakpointObserver, accountService);
  }

  override ngOnInit() {
    this.initForms();
    this.showContent = this.hasPermission('RENEW-MANAGEMENT.LISTING');
    this.idUser = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    this.displayedColumns = [
      'id',
      'deviceInfo',
      'userInfo',
      'licenceInfo',
      'action',
    ];
    console.log('User ID:', this.idUser);

    if (this.idUser) {
      this.loadData();
    }
  }
  async initForms() {
    this.frmRenew = this.fb.group({
      remark: ['', [Validators.required]],
    });
  }

  getVehicleTypeIcon(type: string): string {
    return this.commonService.getVehicleTypeIcon(type);
  }

  async loadData() {
    this.isLoading = true;
    this.vehiclesApiService.getAllVehicleExpirebyUser(this.idUser).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error', 'Failure', res.message);
        }

        this.expiredLicences = (res.data?.result || []).map((item) => ({
          ...item,
          renewPrice: 0,
          selected: false,
        }));
        if (this.expiredLicences.length > 0) {
          this.renewUser = this.expiredLicences[0].user;
        }
        console.log('vehicles: ', this.expiredLicences);
        return;
      },
      error: (err) => {
        this.snackbarService.showMessage('error', 'Failure', err.message);
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }
  async updateSelectionCount() {
    this.selectedCount = this.expiredLicences.filter((x) => x.selected).length;
  }
  toggleAll(event: any) {
    const checked = event.checked;

    this.expiredLicences.forEach((row) => {
      row.selected = checked;
    });

    this.updateSelectionCount();
  }

  isAllSelected(): boolean {
    return (
      this.expiredLicences.length > 0 &&
      this.expiredLicences.every((row) => row.selected)
    );
  }

  async renewLicences() {
    if (!this.frmRenew.valid) return;
    if (this.selectedCount == 0) return;
    const selectedProducts = (this.expiredLicences ?? []).filter(
      (x) => x.selected === true
    );
    const lstProduct = this.prepareProductsForRenew(selectedProducts);
    const payload: RenewLicenceRequestDto = {
      idUser: this.renewUser.idUser,
      idApp: Number(window.localStorage.getItem('appId')),
      remark: this.frmRenew.value.remark,
      orderTotal: 0,
      lstProduct: lstProduct,
    };
    this.billingsApiService.renewLicences(payload).subscribe({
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
  prepareProductsForRenew(vehicles: any[]): RenewLicenceProductDto[] {
    return vehicles.map((v) => {
      const licence = v.device?.licences?.[0];

      const renewalDate = new Date(licence?.expiryDate);
      const today = new Date();

      // days to expire
      const diffDays = Math.max(
        Math.ceil(
          (renewalDate.getTime() - today.getTime()) / (1000 * 3600 * 24)
        ),
        0
      );

      // UOM and months to add
      let addMonth = 12;
      let uom = '12M';

      if (licence?.licenceRenewalType === 'Monthly') {
        addMonth = 1;
        uom = '1M';
      } else if (licence?.licenceRenewalType === 'Quarterly') {
        addMonth = 3;
        uom = '3M';
      }

      // next expiry date
      const nextDate = new Date(renewalDate);
      nextDate.setMonth(nextDate.getMonth() + addMonth);

      // if already expired, add from today
      if (diffDays === 0) {
        nextDate.setTime(today.getTime());
        nextDate.setMonth(today.getMonth() + addMonth);
      }

      return {
        deviceId: v.deviceId,
        name: v.name,
        expireDate: renewalDate.toISOString(),
        expireDays: diffDays,
        expiring: `${diffDays} days`,
        licenceRenewalType: licence?.licenceRenewalType,
        licenceType: licence?.licenceType,
        uom: uom,
        nextExpireDate: nextDate.toISOString(),
        renewPrice: 0,
        checked: true,
      };
    });
  }

  async cancel() {
    await this.location.back();
  }
}
