import { Component, OnInit } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { MultiResponseDto, SelectItemDto, SingleResponseDto, VehicleDetailInfoDto, VehicleGeneralInfoDto, VehicleInfoDto, VehicleRenewalDto,  } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder,  FormControl,  FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { AppInfoApiService, GPSDevicesApiService, UsersApiService, VehiclesApiService,  } from "@bugz-mono/shared-services";
import { ACTION_MODE, } from "../../../shared/common.enum";
import { Location } from '@angular/common';
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { SharedDialogService } from "@bugz-mono/shared-web-dialogs";
import { AccountsService } from "maark-web/src/services/account.service";




@Component({
  selector: 'app-edit-vehicle-renewal',
  templateUrl:'./edit-vehicle-renewal.component.html',
  styleUrls: ['./edit-vehicle-renewal.component.scss'],
})
export class EditVehicleRenewalComponent  extends BaseEntityComponent implements OnInit {
 
  editExpiryForm!: FormGroup;
  vehicleDatasource?: VehicleInfoDto;


  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly vehicleService: VehiclesApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
    accountService: AccountsService
  ) {
    super(activatedRoute,accountService);
  }

  override  ngOnInit(): void {
    super.ngOnInit();
    this.showContent= this.hasPermission('VEHICLES.UPDATE-EXPIRY');
    this.initForms();
    this.route.queryParams.subscribe(params => {
      this.id = params['id'];
      if(this.id){
        this.loadVehicleInfo();
      }
    });
  }
  

  async initForms(){
    this.editExpiryForm = this.fb.group({
      id: ['',],
      renewaldate:[{ value: null, disabled: false }, [Validators.required]],
    });
  }


  async loadVehicleInfo(){
    if(!this.id){
      return;
    }
    this.vehicleService.getOne({id:this.id}).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage("error",'Details not fetched.', );
        }
        this.vehicleDatasource =res.data?.result;
        console.log('vehicle datasource: ',this.vehicleDatasource);
        this.populateExpiryFormFromDatasource();
      },
      error: (err) => {
        console.log(err);
        this.dialogService.openAlertDialog('error',"Error",err.message);
      },
      complete: () => {
        this.snackbarService.showMessage("success",'Details fetch completed.', );
      },
    });
  }
  populateExpiryFormFromDatasource(){
    this.editExpiryForm.patchValue({
      id: this.vehicleDatasource?.id,
      renewaldate:this.vehicleDatasource?.renewaldate,
    });
  }
  async onFormSubmit() {
    if (this.editExpiryForm.valid) {
      const dto: Partial<VehicleRenewalDto> = {
        id: this.editExpiryForm.value.id,
        renewaldateExisting: this.vehicleDatasource?.renewaldate,
        renewaldateNew: this.editExpiryForm.value.renewaldate,
      }; 
      await this.updateExpiryInfo(dto); 
    }
  }

  async updateExpiryInfo(dto : VehicleRenewalDto){
    this.vehicleService.updateRenewalDate(dto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Update Renewal failed",res.message as string);
          return;
        }
        console.log('update response:', res.data?.result);
        this.dialogService.openAlertDialog('success',"Success",`updated Expiry ${this.vehicleDatasource?.vehicleName}`);
        // this.location.back();
      },
      error: (err) => {
        this.snackbarService.showMessage("info",'Unable to update Expiry.', );
      }
    });
  }
  async cancel() {
    await this.location.back();
  }
  async onReset(){
    await this.loadVehicleInfo();
  }
  getStatusTooltip(element?: any): string {
    let str='';
    if(element && element.status){
      str+=`Vehicle Status:${element.status} `;
    }
    if(element && element.remark){
      str+=`Remark:${element.remark}`;
    }
    return str;
  }
  getVehicleTypeIcon(type?:string): string{
    if(type)
    {
      return this.commonService.getVehicleTypeIcon(type as string);
    }
    return '';

  }
  getIsOnlineIcon(type:any): string{
    switch(type){
      case 0: return 'cancel'; break;
      case 1: return 'check_circle'; break;
    }
    return 'error';
  }

  
}
