import { Component, OnInit, } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { AddEditDeviceDto, MultiResponseDto, QueryRequestDto, SelectItemDto, SingleResponseDto,   } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder,  FormGroup,  Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { AppInfoApiService,  GPSDevicesApiService, SimDetailsApiService,   } from "@bugz-mono/shared-services";
import { ACTION_MODE, } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { SharedDialogService } from "@bugz-mono/shared-web-dialogs";
import { AccountsService } from "../../../services/account.service";
import { City, Country, ICity, ICountry, IState, State } from "country-state-city";
@Component({
  selector: 'app-add-edit-view-device',
  templateUrl:'./add-edit-view-device.component.html',
  styleUrls: ['./add-edit-view-device.component.scss'],
})
export class AddEditViewDeviceComponent  extends BaseEntityComponent implements OnInit {

  title:string='';
  frmDevice!: FormGroup;
  datasource?: AddEditDeviceDto;
  appsDatasource?:SelectItemDto[]=[];
  deviceCompanies?: any[] =[];
  deviceTypes?: any[]=[];
  deviceStatuses?: any[]=[];

  simDatasource?: any[]=[];
  selectedSim?: any=null;

  countriesDatasource?:ICountry[];
  selectedCountry?:ICountry;
  statesDatasource?:IState[] =[];
  selectedStateProvince?:IState;
  citiesDatasource?:ICity[] =[];
  selectedCity?:ICity;

  searchSIM= '';
  filteredSIMs?:any[]=[];
  
  constructor(
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly appService: AppInfoApiService,
    private readonly simDetailService : SimDetailsApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
    accountService : AccountsService 
      ) {
        super(activatedRoute,accountService);
  }
    

  override ngOnInit(): void {
    super.ngOnInit();
    this.showContent= this.hasPermission('TRACKERS.CREATE') || this.hasPermission('TRACKERS.UPDATE') ;
    this.addFlag= this.hasPermission('TRACKERS.CREATE');
    this.editFlag= this.hasPermission('TRACKERS.UPDATE');
    this.deleteFlag= this.hasPermission('TRACKERS.DELETE');

    this.loadApps();
    this.setForModeByURL();
    this.initForms();
    this.deviceCompanies = this.commonService.getDeviceCompanies();
    this.deviceTypes= this.commonService.getDeviceTypes();
    this.deviceStatuses=this.commonService.getDeviceStatuses();
    this.countriesDatasource = Country.getAllCountries();
    this.getAllSims();

    this.route.queryParams.subscribe(params => {
      this.id = params['id'];
      if(this.id){
        this.LoadData();
      }
    });
    
    if (this.currentRole === 'Super Admin') {
      this.frmDevice.get('idApp')?.enable();
    } else {
      this.frmDevice.get('idApp')?.setValue(this.accountService.getAppId());
      this.frmDevice.get('idApp')?.disable();
    } 
    switch(this.mode){
      case ACTION_MODE.ADD: this.title="Add new Tracker"; break
      case ACTION_MODE.EDIT: this.title="Edit Tracker info."; break
      case ACTION_MODE.VIEW: this.title="View Tracker info."; break
    }
    
  }
  async setForModeByURL(){
    switch(this.urlLastSegment){
      case 'add': this.mode= ACTION_MODE.ADD; break;
      case 'edit': this.mode= ACTION_MODE.EDIT; break;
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
        return this.appsDatasource = res.data?.result ?? [];
      }, 
      error: (err) => {
        return this.snackbarService.showMessage('error', "API Error");
      }
    });
  }
  onAppChange(event: any): void {
    console.log('on app change event value : ', event);
    this.selectedAppID=event.value as number;
    console.log('new seledctedApp ID : ', this.selectedAppID);
    this.getAllSims();
  }
  onSimChange(event: any): void {
    this.selectedSim = this.simDatasource?.find(sim => sim.id === event.value);
  }
  onCountryChange(event: any): void {
    this.selectedCountry = this.countriesDatasource?.find(country => country.name === event.value);
    this.statesDatasource = State.getStatesOfCountry(this.selectedCountry?.isoCode as string);
  }
  onStateChange(event: any): void {
    this.selectedStateProvince = this.statesDatasource?.find(state => state.name === event.value);
    console.log('selected state:', this.selectedStateProvince);
    this.citiesDatasource = City.getCitiesOfState(this.selectedCountry?.isoCode as string, this.selectedStateProvince?.isoCode as string );
  }
  onCityChange(event: any): void {
    this.selectedCity = this.citiesDatasource?.find(
      city => city.name === event.value
    );
  }
  getCountryFlag(isoCode?:string){
    return this.commonService.getCountryFlag(isoCode);
  }
 
  async getAllSims(){
    this.isLoading=true;
    const searchAppJson =`{"field":"idApp","operator":"eq","value":"${this.selectedAppID}","combine":"and"}`;
    const queryOptions : QueryRequestDto={
      filtersJson :`[${this.commonService.concatJsonStrings(searchAppJson)}]`
    };
    console.log('sim query: ',queryOptions);
    this.simDetailService.getList(queryOptions).subscribe({
      next: (res : MultiResponseDto<any>) => {
        if (!res.success) {
          return this.dialogService.openAlertDialog('error',"Error", res.message);
        }
        console.log('sim datasource: ',res.data?.result);
        return this.simDatasource = res.data?.result ?? [];
        
      }, 
      error: (err) => {
        return this.dialogService.openAlertDialog('error',"Error", err.message);
      },
      complete: () => {
        this.isLoading=false;
      },

    });
  }

  async initForms(){
    this.frmDevice = this.fb.group({
      id: ['',],
      idApp: ['',[Validators.required]],
      imei: ['', [Validators.required,Validators.pattern(/^\d{15}$/)]],
      deviceId: ['',[Validators.required,Validators.pattern(/^\d{12}$|^\d{14}$/)]],
      company: ['', [Validators.required]],
      type: ['', [Validators.required]],
      version: [''],
      country:['', [Validators.required]],
      stateProvince:['', [Validators.required]],
      city:['', [Validators.required]],
      idSim: ['', [Validators.required]],
      status:[],
      remark:[],
    });
    this.frmDevice.get('company')?.valueChanges.subscribe(type => {
      this.autoUpdateDeviceId();
    });

    this.frmDevice.get('imei')?.valueChanges.subscribe(imei => {
      this.autoUpdateDeviceId();
    });
  }
  autoUpdateDeviceId(): void {
    const deviceCompany = this.frmDevice.get('company')?.value;
    const imei = this.frmDevice.get('imei')?.value;
    if (deviceCompany === 'Beiduo' && imei) {
      this.frmDevice.get('deviceId')?.setValue(imei.slice(1));
      this.frmDevice.get('deviceId')?.disable();
    }
    else
    {
      this.frmDevice.get('deviceId')?.enable();
    }

  }

  populateDeviceFormFromDatasource(){
    this.frmDevice.patchValue({
      id: this.datasource?.id,
      idApp: this.datasource?.idApp,
      deviceId:this.datasource?.deviceId,
      imei: this.datasource?.imei,
      type: this.datasource?.type,
      company: this.datasource?.company,
      country: this.datasource?.country,
      stateProvince: this.datasource?.stateProvince,
      city: this.datasource?.city,
      version: this.datasource?.version,
      serialNum: this.datasource?.serialNum,
      idSim: this.datasource?.idSim,
      remark: this.datasource?.remark,
      status: this.datasource?.status
    });
    this.selectedAppID= this.datasource?.idApp;
    this.getAllSims();
    this.selectedSim = this.simDatasource?.find(sim => sim.id === this.datasource?.idSim);
  }
  
  async LoadData(){
    if(!this.id){
      return;
    }
    this.isLoading=true;
    this.devicesService.getOne({id:this.id}).subscribe({
      next: (res) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Failure",res.message);
        }
        this.datasource =res.data?.result;
        console.log('datasource:',this.datasource);
        this.populateDeviceFormFromDatasource();
      },
      error: (err) => {
        console.log(err);
        this.dialogService.openAlertDialog('error',"Error",err.message);
      },
      complete: () => {
        this.isLoading=false;
      },
    });
  }
  // this.filterSIMs = this.simDatasource ? this.simDatasource.filter(sim =>sim.serialNum?.toLowerCase().includes(this.searchSIM.toLowerCase())) : [];

  filterSIMs()  {
    this.filteredSIMs = this.simDatasource?.filter(sim => sim.serialNum?.toLowerCase().includes(this.searchSIM.toLowerCase()));
    return this.filteredSIMs;
  }
  onSearchChange() {
    // if (this.searchSIM) {
    //   this.filteredSIMs = this.simDatasource?.filter(sim => sim.serialNum?.toLowerCase().includes(this.searchSIM.toLowerCase()));
    // } else {
    //   this.filteredSIMs = this.simDatasource;
    // }
  }
  searchClosed(){
    this.searchSIM="";
  }
  async onSubmit() {
    if (this.frmDevice.valid) {
      const deviceDto : AddEditDeviceDto = {
        id: this.frmDevice.value.id,
        idApp:this.frmDevice.value.idApp,
        imei: this.frmDevice.value.imei,
        deviceId: this.frmDevice.value.deviceId,
        type: this.frmDevice.value.type,
        company: this.frmDevice.value.company,
        idSim: this.frmDevice.value.idSim,
        country: this.frmDevice.value.country,
        stateProvince: this.frmDevice.value.stateProvince,
        city: this.frmDevice.value.city,
        version: this.frmDevice.value.version,
        status:this.frmDevice.value.status,
        remark: this.frmDevice.value.remark,
      };
      switch(this.mode){
        case ACTION_MODE.ADD:
          await this.createDevice(deviceDto); 
          break;
        case ACTION_MODE.EDIT:
          await this.updateDevice(deviceDto); 
          break;
      }
    }
  }
  async createDevice(deviceDto : AddEditDeviceDto){
    console.log('DTO:',deviceDto);
    this.devicesService.createDevice(deviceDto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        console.log('response:',res);
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Create Device failed",res.message);
          return;
        }
        console.log('create response:', res.data?.result);
        
        this.location.back();
      },
      error: (err) => {
        this.dialogService.openAlertDialog('warning',"Create Device failed",err.message);
      }
    });
  }
  async updateDevice(deviceDto : AddEditDeviceDto){
    this.devicesService.updateDevice(deviceDto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Update Device failed",res.message);
          return;
        }
        console.log('update response:', res.data?.result);
        this.dialogService.openAlertDialog('success',"Success",`updated device ${this.frmDevice.value.deviceId}`);
        // this.location.back();
      },
      error: (err) => {
        this.snackbarService.showMessage("info",'Unable to update Device.', );
      }
    });
  }
  async cancel() {
    await this.location.back();
  }
  async onReset(){
    await this.LoadData();
  }
  
}
