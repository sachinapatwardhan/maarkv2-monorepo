import { Component, OnInit } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { MultiResponseDto, SelectItemDto, SingleResponseDto, VehicleDetailInfoDto, VehicleGeneralInfoDto,  } from "@bugz-mono/shared-dtos";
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
  selector: 'app-edit-vehicle-detail',
  templateUrl:'./edit-vehicle-detail.component.html',
  styleUrls: ['./edit-vehicle-detail.component.scss'],
})
export class EditVehicleDetailComponent  extends BaseEntityComponent implements OnInit {
 
  detailInfoForm!: FormGroup;
  detailInfoDatasource?: VehicleDetailInfoDto;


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
    this.showContent= this.hasPermission('VEHICLES.VIEW-DETAILS');
    this.initForms();
    this.route.queryParams.subscribe(params => {
      this.id = params['id'];
      if(this.id){
        this.loadVehicleDetails();
      }
    });
  }
  
  getVehicleTypeIcon(type:string): string{
    return this.commonService.getVehicleTypeIcon(type);
  }
  getIsOnlineIcon(type:any): string{
    switch(type){
      case 0: return 'cancel'; break;
      case 1: return 'check_circle'; break;
    }
    return 'error';
  }
  async initForms(){
    this.detailInfoForm = this.fb.group({
      id: ['',],
      maxSpeed: [0, [Validators.required, Validators.min(0), Validators.max(200)]],
      gprsInterval: [{ value: 10, disabled: true }, [Validators.required]],
      gprsStopInterval: [{ value: 0, disabled: true }, [Validators.required]],
      sleepMode: [{ value: null, disabled: true }, [Validators.required]],
      arm:[{ value: null, disabled: true }, [Validators.required]],
      odoMeter: [{ value: null, disabled: true }, [Validators.required, Validators.required,Validators.max(9999)]],
      heartbeatInterval:[{ value: null, disabled: true }, [Validators.required, Validators.max(65535)]],
      acc:[{ value: null, disabled: true }, [Validators.required, Validators.max(48)]],
    });
  }

  async updateFieldVisibility() {
    const controls = this.detailInfoForm.controls;
    switch(this.detailInfoDatasource?.deviceCompany){
      case 'Maark':
        controls["sleepMode"].enable(); controls["gprsInterval"].enable(); controls["gprsStopInterval"].enable();
        controls["heartbeatInterval"].enable(); controls["acc"].enable(); controls["arm"].enable(); controls["odoMeter"].enable();
        break;
      case 'Beiduo':
        controls["sleepMode"].disable(); controls["gprsInterval"].disable(); controls["gprsStopInterval"].disable();
        controls["heartbeatInterval"].disable(); controls["acc"].disable(); controls["arm"].enable(); controls["odoMeter"].enable();
        break;
      default:
        controls["sleepMode"].disable(); controls["gprsInterval"].disable(); controls["gprsStopInterval"].disable();
        controls["heartbeatInterval"].disable(); controls["acc"].disable(); controls["arm"].disable(); controls["odoMeter"].disable();
        break;
    }
  }


  populateDetailInfoFormFromDatasource(){
    this.detailInfoForm.patchValue({
      id: this.detailInfoDatasource?.id,
      maxSpeed:this.detailInfoDatasource?.maxSpeed,
      gprsInterval: this.detailInfoDatasource?.gprsInterval,
      gprsStopInterval: this.detailInfoDatasource?.gprsStopInterval,
      sleepMode: this.detailInfoDatasource?.sleepMode,
      arm: this.detailInfoDatasource?.arm,
      odoMeter: this.detailInfoDatasource?.odoMeter,
      heartbeatInterval: this.detailInfoDatasource?.heartbeatInterval,
      acc: this.detailInfoDatasource?.acc,
    });

    this.updateFieldVisibility();
  }
  async loadVehicleDetails(){
    if(!this.id){
      return;
    }
    this.vehicleService.getVehicleDetails(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage("error",'Details not fetched.', );
        }
        console.log('general info datasource:',res);
        this.detailInfoDatasource =res.data?.result;
        this.populateDetailInfoFormFromDatasource();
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
  
  async onDetailsFormSubmit() {
    if (this.detailInfoForm.valid) {
      const dto: Partial<VehicleDetailInfoDto> = {
        id: this.detailInfoForm.value.id,
        maxSpeed:this.detailInfoForm.value.maxSpeed,
      }; 
      
      if(this.detailInfoForm.get('sleepMode')?.enabled) dto.sleepMode= this.detailInfoForm.value.sleepMode;
      if(this.detailInfoForm.get('gprsInterval')?.enabled) dto.gprsInterval= this.detailInfoForm.value.gprsInterval;
      if(this.detailInfoForm.get('gprsStopInterval')?.enabled) dto.gprsStopInterval= this.detailInfoForm.value.gprsStopInterval;
      if(this.detailInfoForm.get('heartbeatInterval')?.enabled) dto.heartbeatInterval= this.detailInfoForm.value.heartbeatInterval;
      if(this.detailInfoForm.get('acc')?.enabled) dto.acc= this.detailInfoForm.value.acc;
      if(this.detailInfoForm.get('arm')?.enabled) dto.arm= this.detailInfoForm.value.arm;
      if(this.detailInfoForm.get('odoMeter')?.enabled) dto.odoMeter= this.detailInfoForm.value.odoMeter;
      await this.updateDetailInfo(dto); 
    }
  }

  async updateDetailInfo(dto : VehicleDetailInfoDto){
    this.vehicleService.updateVehicleDetailInfo(dto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Update Detail failed",res.message as string);
          return;
        }
        console.log('update response:', res.data?.result);
        this.dialogService.openAlertDialog('success',"Success",`updated Detail ${this.detailInfoDatasource?.vehicleName}`);
        // this.location.back();
      },
      error: (err) => {
        this.snackbarService.showMessage("info",'Unable to update Detail.', );
      }
    });
  }
  async cancel() {
    await this.location.back();
  }
  async onReset(){
    await this.loadVehicleDetails();
  }

  
}
