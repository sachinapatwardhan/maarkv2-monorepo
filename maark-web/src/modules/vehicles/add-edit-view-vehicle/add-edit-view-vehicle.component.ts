import { Component, OnInit } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { MultiResponseDto, SelectItemDto, SingleResponseDto, VehicleDetailInfoDto, VehicleGeneralInfoDto,  } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder,  FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { GPSDevicesApiService, UsersApiService, VehiclesApiService,  } from "@bugz-mono/shared-services";
import { ACTION_MODE, } from "../../../shared/common.enum";
import { Location } from '@angular/common';
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { SharedDialogService } from "@bugz-mono/shared-web-dialogs";
import { AccountsService } from "maark-web/src/services/account.service";
@Component({
  selector: 'app-add-edit-view-vehicle',
  templateUrl:'./add-edit-view-vehicle.component.html',
  styleUrls: ['./add-edit-view-vehicle.component.scss'],
})
export class AddEditViewVehicleComponent  extends BaseEntityComponent implements OnInit {
  
  appsDatasource?:SelectItemDto[]=[];
  showGeneralInfo:boolean=false;
  showDetailInfo:boolean=false;
  
  generalInfoForm!: FormGroup;
  generalInfoDatasource?: VehicleGeneralInfoDto;
  
  detailInfoForm!: FormGroup;
  detailInfoDatasource?: VehicleGeneralInfoDto;

  vehicleTypeDatasource?:any[]=[];
  usersDatasource?:any[]=[];
  devicesDatasource?:any[]=[];

  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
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
    this.initForms();
    this.getAllVehicleTypes();
    this.getAllUserEmails();
    this.getAllDeviceIMEI();
    
    if(this.id){
      this.LoadGeneralInfo();
    }
  }

  getAllVehicleTypes(){
    this.vehicleService.getVehicleTypes().subscribe({
      next: (res) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog('error',"Error", res.message);
        }
        return this.vehicleTypeDatasource = res.data?.result || [];
      }, 
      error: (err) => {
        return this.dialogService.openAlertDialog('error',"Error", err.message);
      }
    });
  }
  getAllUserEmails(){
    const idApp = this.generalInfoForm.value.idApp;
    this.userService.getAllCustomers(idApp).subscribe({
      next: (res) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog('error',"Error", res.message);
        }
        return this.usersDatasource = res.data?.result || [];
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
      imei:[null, [Validators.required]],
    });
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
  }

  async LoadGeneralInfo(){
    if(!this.id){
      return;
    }
    this.vehicleService.getGeneralInfo(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Failure",res.message);
        }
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
    await this.LoadGeneralInfo();
  }

  
}
