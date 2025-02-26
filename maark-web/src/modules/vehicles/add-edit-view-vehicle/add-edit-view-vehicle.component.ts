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
import { map, Observable, of, startWith } from "rxjs";
import { Console } from "node:console";
export enum VEHICLE_FORM_MODE {
  NONE='none',
  ADD_GENERAL_INFO = 'add-generalinfo',
  EDIT_GENERAL_INFO = 'edit-generalinfo',
  EDIT_DETAIL_INFO = 'edit-detailinfo',
  VIEW_LOCATION = 'view-location',
}


@Component({
  selector: 'app-add-edit-view-vehicle',
  templateUrl:'./add-edit-view-vehicle.component.html',
  styleUrls: ['./add-edit-view-vehicle.component.scss'],
})
export class AddEditViewVehicleComponent  extends BaseEntityComponent implements OnInit {
  formMode=VEHICLE_FORM_MODE.NONE;
  appsDatasource?:SelectItemDto[]=[];
  showGeneralInfo:boolean=false;
  showDetailInfo:boolean=false;
  
  generalInfoForm!: FormGroup;
  generalInfoDatasource?: VehicleGeneralInfoDto;
  
  detailInfoForm!: FormGroup;
  detailInfoDatasource?: VehicleGeneralInfoDto;

  appDatasource?:any[]=[];
  vehicleTypeDatasource?:any[]=[];
  
  devicesDatasource?:any[]=[];

  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly appService: AppInfoApiService,
    private readonly vehicleService: VehiclesApiService,
    private readonly userService: UsersApiService,
    private readonly gpsDeviceService: GPSDevicesApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
    accountService: AccountsService
  ) {
    super(activatedRoute,accountService);
  }

  override  ngOnInit(): void {
    super.ngOnInit();
    this.setForModeByURL();
    this.initForms();
    this.getAllVehicleTypes();

    this.getAllDeviceIMEI();
    this.route.queryParams.subscribe(params => {
      this.id = params['id'];
      if(this.id){
        this.loadGeneralInfo();
      }
    });
    
    console.log('general info datasource: ',this.generalInfoDatasource);
    if (this.currentRole === 'Super Admin') {
      this.generalInfoForm.get('idApp')?.enable();
    } else {
      this.generalInfoForm.get('idApp')?.setValue(this.accountService.getAppId());
      this.generalInfoForm.get('idApp')?.disable();
    } 
    this.loadApps();
    
    
  }
  async setForModeByURL(){
    switch(this.urlLastSegment){
      case 'add-generalinfo': 
        this.mode= ACTION_MODE.ADD;   
        this.formMode= VEHICLE_FORM_MODE.ADD_GENERAL_INFO; 
        this.showGeneralInfo=true;
        break;
      case 'edit-generalinfo': 
        this.mode= ACTION_MODE.EDIT; 
        this.formMode= VEHICLE_FORM_MODE.EDIT_GENERAL_INFO; 
        this.showGeneralInfo=true;
        break;
      case 'edit-detailinfo':
        this.formMode= VEHICLE_FORM_MODE.EDIT_DETAIL_INFO; 
        this.mode= ACTION_MODE.EDIT;
        this.showGeneralInfo=true; 
        break;
      case 'view': this.mode= ACTION_MODE.VIEW; break;
    }
  }
  async loadApps(){
    this.appService.getList().subscribe({
      next: (res) => {
        // console.log('apps response:',res);
        if (!res.success) {
          return this.snackbarService.showMessage(res.message, "Error");
        }
        console.log('appdatasource',res.data?.result);
        return this.appsDatasource = res.data?.result ?? [];
      }, 
      error: (err) => {
        return this.snackbarService.showMessage('error', "API Error");
      }
    });
  }
  getAllVehicleTypes(){
    this.vehicleService.getVehicleTypes().subscribe({
      next: (res) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog('error',"Error", res.message);
        }
        this.vehicleTypeDatasource = res.data?.result || [];
        console.log('vehtype source:',this.vehicleTypeDatasource);
        return res;
      }, 
      error: (err) => {
        return this.dialogService.openAlertDialog('error',"Error", err.message);
      }
    });
  }
  getAllDeviceIMEI(){
    this.gpsDeviceService.getDevicesList().subscribe({
      next: (res : MultiResponseDto<any>) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog('error',"Error", res.message);
        }
        return this.devicesDatasource = res.data?.result || [];
      }, 
      error: (err) => {
        return this.dialogService.openAlertDialog('error',"Error", err.message);
      }
    });
  }



  async initForms(){
    this.generalInfoForm = this.fb.group({
      id: ['',],
      email: ['', [Validators.required,Validators.email]],
      idApp: ['',[Validators.required]],
      vehicleName: ['', [Validators.required]],
      vehicelTypeId: ['', [Validators.required]],
      deviceKeyType:[{ value: 'IMEI', disabled: this.mode===ACTION_MODE.EDIT }],
      deviceKeyValue:[null, [Validators.required]],
    });
    
  }
  get selectedDeviceKeyType() {
    return this.generalInfoForm.get('deviceKeyType')?.value;
  }

  populateGeneralInfoFormFromDatasource(){
    this.generalInfoForm.patchValue({
      id: this.generalInfoDatasource?.id,
      email:this.generalInfoDatasource?.email,
      idApp: this.generalInfoDatasource?.idApp,
      vehicleName: this.generalInfoDatasource?.vehicleName,
      vehicelTypeId: this.generalInfoDatasource?.vehicelTypeId,
      imei: this.generalInfoDatasource?.imei,
    });
    if(this.generalInfoDatasource?.deviceId){
      this.generalInfoForm.patchValue({
        deviceKeyType: 'DeviceID',
        deviceKeyValue:this.generalInfoDatasource?.deviceId,
      });
    }
    if(this.generalInfoDatasource?.imei){
      this.generalInfoForm.patchValue({
        deviceKeyType: 'IMEI',
        deviceKeyValue:this.generalInfoDatasource?.imei,
      });
    }
    console.log('mode: ', this.mode);
    
  }
  onAppChange(event: any): void {
    
  }
  async loadGeneralInfo(){
    if(!this.id){
      return;
    }
    this.vehicleService.getGeneralInfo(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage("error",'Device not fetched.', );
        }
        console.log('general info datasource:',res);
        this.generalInfoDatasource =res.data?.result;
        this.populateGeneralInfoFormFromDatasource();
      },
      error: (err) => {
        console.log(err);
        this.dialogService.openAlertDialog('error',"Error",err.message);
      },
      complete: () => {
        this.snackbarService.showMessage("success",'Device fetch completed.', );
      },
    });
  }
  async onGeneralInfoSubmit() {
    if (this.generalInfoForm.valid) {
      const dto : VehicleGeneralInfoDto = {
        id: this.generalInfoForm.value.id,
        email: this.generalInfoForm.value.email,
        idApp: this.generalInfoForm.value.idApp,
        imei: this.generalInfoForm.value.imei,
        vehicleName: this.generalInfoForm.value.vehicleName,
        vehicelTypeId: this.generalInfoForm.value.vehicelTypeId
      };
      dto.deviceId = (this.selectedDeviceKeyType==='DeviceID') ? this.generalInfoForm.value.deviceKeyValue : undefined;
      dto.imei = (this.selectedDeviceKeyType==='IMEI') ? this.generalInfoForm.value.deviceKeyValue : undefined;
      switch(this.mode){
        case ACTION_MODE.ADD:
          await this.createGeneralInfo(dto); 
          break;
        case ACTION_MODE.EDIT:
          await this.updateGeneralInfo(dto); 
          break;
      }
    }
  }
  async createGeneralInfo(dto : VehicleGeneralInfoDto){
    this.vehicleService.createVehicleGeneralInfo(dto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        console.log('response:',res);
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Create Vehicle failed",res.message);
          return;
        }
        console.log('create Vehicle response:', res.data?.result);
        
        this.location.back();
      },
      error: (err) => {
        this.dialogService.openAlertDialog('warning',"Create Vehicle failed",err.message);
      }
    });
  }
  async updateGeneralInfo(dto : VehicleGeneralInfoDto){
    this.vehicleService.updateVehicleGeneralInfo(dto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Update Device failed",res.message as string);
          return;
        }
        console.log('update response:', res.data?.result);
        this.dialogService.openAlertDialog('success',"Success",`updated device ${this.generalInfoForm.value.vehicleName}`);
        // this.location.back();
      },
      error: (err) => {
        this.snackbarService.showMessage("info",'Unable to update Device.', );
      }
    });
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
        this.dialogService.openAlertDialog('success',"Success",`updated Detail ${this.generalInfoForm.value.vehicleName}`);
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
    await this.loadGeneralInfo();
  }

  
}
