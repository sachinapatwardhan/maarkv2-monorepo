import { Component, OnInit, } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { AddEditSimInfoDto, SelectItemDto, SingleResponseDto,   } from "@bugz-mono/shared-dtos";
import { ActivatedRoute} from "@angular/router";
import { FormBuilder,  FormGroup,  Validators } from "@angular/forms";
import { AppInfoApiService,  SimDetailsApiService, TelCompanyApiService,   } from "@bugz-mono/shared-services";
import { ACTION_MODE, } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { SharedDialogService } from "@bugz-mono/shared-web-dialogs";
import { AccountsService } from "../../../services/account.service";
@Component({
  selector: 'app-add-edit-view-sim-detail',
  templateUrl:'./add-edit-view-sim-detail.component.html',
  styleUrls: ['./add-edit-view-sim-detail.component.scss'],
})
export class AddEditViewSimDetailComponent  extends BaseEntityComponent implements OnInit {

  title:string='';
  frmSimDetail!: FormGroup;
  datasource?: AddEditSimInfoDto;
  appsDatasource?:SelectItemDto[]=[];
  telCompanies?: any[]=[];
  simStatuses?: any[]=[];
  
  constructor(
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly telCompanyService : TelCompanyApiService,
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
    this.showContent= this.hasPermission('SIM.CREATE') || this.hasPermission('SIM.UPDATE') ;
    this.addFlag= this.hasPermission('SIM.CREATE');
    this.editFlag= this.hasPermission('SIM.UPDATE');
    this.deleteFlag= this.hasPermission('SIM.DELETE');
    this.loadTelCompanies();
    this.loadApps();
    this.setForModeByURL();
    this.initForms();
    this.simStatuses=this.commonService.getSimStatuses();
    this.route.queryParams.subscribe(params => {
      this.id = params['id'];
      if(this.id){
        this.LoadData();
      }
    });
    
    if (this.currentRole === 'Super Admin') {
      this.frmSimDetail.get('idApp')?.enable();
    } else {
      this.frmSimDetail.get('idApp')?.setValue(this.accountService.getAppId());
      this.frmSimDetail.get('idApp')?.disable();
    } 
    switch(this.mode){
      case ACTION_MODE.ADD: 
        this.title="Add new SIM"; 
        this.frmSimDetail.get('status')?.setValue('Unassigned');
        this.frmSimDetail.get('status')?.disable();
        break
      case ACTION_MODE.EDIT: this.title="Edit SIM info."; break
      case ACTION_MODE.VIEW: this.title="View SIM info."; break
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
    this.isLoading=true;
    this.appService.getList().subscribe({
      next: (res) => {
        // console.log('apps response:',res);
        if (!res.success) {
          return this.snackbarService.showMessage(res.message, "Error");
        }
        return this.appsDatasource = res.data?.result ?? [];
      }, 
      error: (err) => {
        return this.snackbarService.showMessage('error', "API Error:${err.message}");
      },
      complete: () => {
        this.isLoading=false;
      },
    });
  }
  async loadTelCompanies(){
    this.isLoading=true;
    this.telCompanyService.getAll().subscribe({
      next: (res) => {
        if (!res.success) {
          return this.snackbarService.showMessage('error', res.message);
        }
        return this.telCompanies = res.data?.result?? [];
      },
      error: (err) => {
        return this.snackbarService.showMessage('error', "API Error");
      },
      complete: () => {
        this.isLoading=false;
      },
    });
  }
  onAppChange(event: any): void {
    console.log('on app change event value : ', event);
    this.selectedAppID=event.value as number;
  }
  async initForms(){
    this.frmSimDetail = this.fb.group({
      id: ['',],
      idApp: ['',[Validators.required]],
      idTelCo: ['',[Validators.required]],
      serialNum: ['', [Validators.required,Validators.pattern(/^\d{10,22}$/),Validators.minLength(10), Validators.maxLength(22)]],
      phoneNum: ['',[Validators.required, Validators.pattern(/^\d{10,15}$/), Validators.minLength(10), Validators.maxLength(15)]],
      status:['',[Validators.required]],
    });
  }
  populateSimDetailFormFromDatasource(){
    this.frmSimDetail.patchValue({
      id: this.datasource?.id,
      serialNum: this.datasource?.serialNum,
      phoneNum: this.datasource?.phoneNum,
      idApp: this.datasource?.idApp,
      idTelCo: this.datasource?.idTelCo,
      status: this.datasource?.status
    });
    this.selectedAppID= this.datasource?.idApp;
  }
  async LoadData(){
    if(!this.id){
      return;
    }
    this.isLoading=true;
    this.simDetailService.getOne({id:this.id}).subscribe({
      next: (res) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Failure",res.message);
        }
        this.datasource =res.data?.result;
        console.log('datasource:',this.datasource);
        this.populateSimDetailFormFromDatasource();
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
  async onSubmit() {
    if (this.frmSimDetail.valid) {
      const dto : AddEditSimInfoDto = {
        id: this.frmSimDetail.value.id,
        idApp:this.frmSimDetail.value.idApp,
        idTelCo: this.frmSimDetail.value.idTelCo,
        serialNum: this.frmSimDetail.value.serialNum,
        phoneNum: this.frmSimDetail.value.phoneNum,
        status:this.frmSimDetail.value.status,
      };
      if(this.mode== ACTION_MODE.ADD){
        dto.status='Unassigned';
      }

      console.log('dto formed: ', dto);
      switch(this.mode){
        case ACTION_MODE.ADD:
          await this.createSimDetail(dto); 
          break;
        case ACTION_MODE.EDIT:
          await this.updateSimDetail(dto); 
          break;
      }
    }
  }
  async createSimDetail(dto : AddEditSimInfoDto){
    this.isLoading=true;
    this.simDetailService.createSimDetail(dto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        console.log('response:',res);
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Create Device failed",res.message);
          return;
        }
        this.dialogService.openAlertDialog('success',"Success",`Created SIM ${dto.serialNum}`);
      },
      error: (err) => {
        this.dialogService.openAlertDialog('warning',"Create Device failed",err.message);
      },
      complete: () => {
        this.isLoading=false;
      },
    });
  }
  async updateSimDetail(deviceDto : AddEditSimInfoDto){
    this.isLoading=true;
    this.simDetailService.updateSimDetail(deviceDto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Update SIM failed",res.message);
          return;
        }
        this.dialogService.openAlertDialog('success',"Success",`updated SIM ${this.frmSimDetail.value.serialNum}`);
      },
      error: (err) => {
        this.snackbarService.showMessage("info",'Unable to update SIM.', );
      },
      complete: () => {
        this.isLoading=false;
      },
    });
  }
  async cancel() {
    await this.location.back();
  }
  async onReset(){
    await this.LoadData();
  }
  
}
