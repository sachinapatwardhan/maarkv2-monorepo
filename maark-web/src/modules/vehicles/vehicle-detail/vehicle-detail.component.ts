import { Component, EventEmitter, Input, OnChanges, OnInit, Output, signal, SimpleChanges } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { AddEditDeviceDto, AddEditVehicleDto, MultiResponseDto, SingleResponseDto, TelCompanyInfoDto,  } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder,  FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { CountryApiService, GPSDevicesApiService, SimDetailsApiService, TelCompanyApiService, VehiclesApiService,  } from "@bugz-mono/shared-services";
import { ACTION_MODE, } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { MatSelectChange } from "@angular/material/select";
import { SharedDialogService } from "@bugz-mono/shared-web-dialogs";
import { Tblgpsdevice, Tblvehicle } from "@bugz-mono/shared-database";
import { DataSource } from "typeorm";
import { AccountsService } from "../../../services/account.service";
@Component({
  selector: 'app-vehicle-detail',
  templateUrl:'./vehicle-detail.component.html',
  styleUrls: ['./vehicle-detail.component.scss'],
})
export class VehicleDetailComponent  extends BaseEntityComponent implements OnInit, OnChanges  {
  @Input() datasource?: any;
  @Output() onDataSave = new EventEmitter<DataSource>(); 
  
  frmVehicleInfo!: FormGroup;
  frmUserInfo!: FormGroup;
  frmDeviceInfo!:FormGroup;
  frmAdditionalInfo!:FormGroup;

  telCompanies?:TelCompanyInfoDto[] =[];
  deviceTypes?:any[]=[];
  deviceStatuses?:any[]=[];
  simDetails?:any[]=[];
  countries?:any[]=[];
  vehicleTypes=[{id:1, type:'Bike'},{id:2, type:'Car'},{id:4, type:'Truck'},{id:6, type:'Other'}]
  ngOnChanges(changes: SimpleChanges) {
    this.initForms();
    this.populateVehicleInfoFromDatasource();
    this.mode =(this.datasource?.id)? ACTION_MODE.EDIT : ACTION_MODE.ADD; 
    if (changes['dataSource']) {
      console.log('Data source updated:', this.datasource);
    }
  }
  
  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly vehiclesService: VehiclesApiService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly telCompanyService: TelCompanyApiService,
    private readonly countryService: CountryApiService,
    private readonly simDetailService : SimDetailsApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
    accountService: AccountsService
  ) {
    super(activatedRoute,accountService);
  }

  ngOnInit(): void {
    this.initForms();
  }
  
  async initForms(){
    this.frmVehicleInfo = this.fb.group({
      name: ['',[Validators.required]],
      vehicleType: ['',[Validators.required]],
      email:['',[Validators.required,Validators.email]],
      imei:['',[Validators.required]]
    });
  }

  populateVehicleInfoFromDatasource(){
    this.frmVehicleInfo.patchValue({
      name: this.datasource?.name,
      vehicleType: this.datasource?.vehicleType?.type,
      email: this.datasource?.user?.email,
      imei: this.datasource?.device?.imei
    });
    this.id= this.datasource?.id;
    console.log('patched form:', this.frmVehicleInfo);
  }
  async addNewVehicle(){
    this.datasource= null;
    this.mode= ACTION_MODE.ADD;
    this.populateVehicleInfoFromDatasource();
  }
  
  async onSubmit() {
    console.log('vehicle form submitted:');
    if (this.frmVehicleInfo.valid) {
      const deviceDto : AddEditVehicleDto = {
        id: this.id,
        name: this.frmVehicleInfo.value.name,
        imei: this.frmVehicleInfo.value.imei,
        email: this.frmVehicleInfo.value.email,
        vehicleType: this.vehicleTypes.find(vehicle => vehicle.type === this.frmVehicleInfo.value.vehicleType)?.id,
      };
      switch(this.mode){
        case ACTION_MODE.ADD:
          await this.createVehicle(deviceDto); 
          break;
        case ACTION_MODE.EDIT:
          await this.updateVehicle(deviceDto); 
          break;
      }
    }
  }
  async createVehicle(dto : AddEditVehicleDto){
    console.log('DTO:',dto);
    this.devicesService.createDevice(dto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        console.log('response:',res);
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Create Vehicle failed",res.message as string);
          return;
        }
        console.log('create response:', res.data?.result);
        this.onDataSave.emit(this.datasource);
      },
      error: (err) => {
        this.dialogService.openAlertDialog('warning',"Create Vehicle failed",err.message);
      }
    });
  }
  async updateVehicle(dto : AddEditVehicleDto){
    console.log('DTO:',dto);
    this.vehiclesService.updateVehicle(dto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Update Vehicle failed",res.message as string);
          return;
        }
        console.log('update response:', res.data?.result);
        this.dialogService.openAlertDialog('success',"Success",`updated vehicle ${this.frmVehicleInfo.value.name}`);
        this.onDataSave.emit(this.datasource);
      },
      error: (err) => {
        this.snackbarService.showMessage("info",'Unable to update Device.', );
      }
    });
  }
  async cancel() {
    await this.location.back();
  }
  
  
  
}
