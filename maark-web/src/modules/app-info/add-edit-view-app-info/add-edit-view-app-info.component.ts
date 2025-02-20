import { Component, OnInit } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { SingleResponseDto, UpdateAppInfoDto,  } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder,  FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { AppInfoApiService,   } from "@bugz-mono/shared-services";
import { IMAGE_TYPES, LICENCE_RENEWAL_TYPE, LICENCE_TYPE, } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { SharedDialogService } from "@bugz-mono/shared-web-dialogs";
import { environment } from "@bugz-mono/shared-environments";
import { AccountsService } from "../../../services/account.service";

@Component({
  selector: 'app-add-edit-view-app-info',
  templateUrl:'./add-edit-view-app-info.component.html',
  styleUrls: ['./add-edit-view-app-info.component.scss'],
})
export class AddEditViewAppInfoComponent  extends BaseEntityComponent implements OnInit {
  appImageUrl = environment.appImageUrl;
  IMAGE_TYPES=IMAGE_TYPES;
  licenceTypes = LICENCE_TYPE;
  licenceRenewalTypes = LICENCE_RENEWAL_TYPE;
  isLoading=false;

  imageLogoSource?: string | ArrayBuffer | null = null;
  imageLogoUploaded= false;
  imageLogoFile?: File | null;

  webAppLoginLogoSource? : string | ArrayBuffer | null = null;
  webAppLoginLogoUploaded= false;
  webAppLoginLogoFile?: File|null;

  webAppHeaderLogoSource? : string | ArrayBuffer | null = null;
  webAppHeaderLogoUploaded= false;
  webAppHeaderLogoFile?: File|null;

  iosCertificateSource? : string | ArrayBuffer | null = null;
  iosCertificateUploaded= false;
  iosCertificateFile?: File|null;
  
  iosKeySource? : string | ArrayBuffer | null = null;
  iosKeyUploaded= false;
  iosKeyFile?: File|null;

  frmAppInfo!: FormGroup;
  datasource?: UpdateAppInfoDto;

  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly appInfoService: AppInfoApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
    accountService : AccountsService 
        ) {
          super(activatedRoute,accountService);
        }
 override ngOnInit(): void {
    this.initForms();
    if(this.id){
      this.LoadData();
    }
  }

  async initForms(){
    this.frmAppInfo = this.fb.group({
      id: ['',],
      appName: ['newApp test', [Validators.required]],
      bundleId: ['com.example.app',[Validators.required,Validators.pattern(/^com\.[a-zA-Z0-9]+(\.[a-zA-Z0-9]+)+$/)]],
      androidId: [''],
      androidSenderId: [''],
      adminUrl:['http://example.com', [Validators.required,Validators.pattern(/^(https?:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/.*)?$/)]],
      webAppUrl: ['https://example.com:8080/path', [Validators.required,Validators.pattern(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/.*)?$/)]],
      licenceType:['', [Validators.required]],
      licenceRenewalType:['', [Validators.required]],
      imageLogo:[''],
      webAppLoginLogo:[''],
      webAppHeaderLogo:[''],
      iosCertificate:[''],
      iosKey:[''],
      backColor:[''],
      foreColor:[''],
    });

  }

  async populateAppFormFromDatasource(){
    this.frmAppInfo.patchValue({
      id: this.datasource?.id,
      appName:this.datasource?.appName,
      bundleId: this.datasource?.bundleId,
      androidId: this.datasource?.androidId,
      androidSenderId: this.datasource?.androidSenderId,
      adminUrl: this.datasource?.adminUrl,
      webAppUrl: this.datasource?.webAppUrl,
      licenceType: this.datasource?.licenceType,
      licenceRenewalType: this.datasource?.licenceRenewalType,
      imageLogo: this.datasource?.imageLogo,
      webAppLoginLogo: this.datasource?.webAppLoginLogo,
      webAppHeaderLogo: this.datasource?.webAppHeaderLogo,
      iosCertificate: this.datasource?.iosCertificate,
      iosKey: this.datasource?.iosKey,
      backColor: this.datasource?.backColor,
      foreColor: this.datasource?.foreColor
    });
    if(this.datasource?.imageLogo){
      const logoFile =`${environment.appImageUrl}${this.datasource?.imageLogo}`
      this.imageLogoSource =logoFile;
    }
    if(this.datasource?.webAppHeaderLogo){
      this.webAppHeaderLogoSource =environment.appImageUrl + this.datasource?.webAppHeaderLogo;
    }
    if(this.datasource?.webAppLoginLogo){
      this.webAppLoginLogoSource =environment.appImageUrl + this.datasource?.webAppLoginLogo;
    }
  }

  async LoadData(){
    if(!this.id){
      return;
    }
    this.appInfoService.getOne({id:this.id}).subscribe({
      next: (res) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Failure",res.message);
        }
        this.datasource =res.data?.result;
        console.log('datasource:',this.datasource);
        this.populateAppFormFromDatasource();
      },
      error: (err) => {
        console.log(err);
        this.dialogService.openAlertDialog('error',"Error",err.message);
      },
      complete: () => {
        this.snackbarService.showMessage("success",'App fetch completed.', );
      },
    });
  }

  onFileSelected(event: Event, imageType: IMAGE_TYPES): void {
    const fileInput = event.target as HTMLInputElement;
    if (fileInput.files && fileInput.files[0]) {
      const file = fileInput.files[0];
      const fileName = file.name; 
      console.log(`Selected file: ${fileName}`);
      const reader = new FileReader();
      reader.onload = (e) => {
        switch(imageType){
          case IMAGE_TYPES.APP_LOGO:
            this.imageLogoSource =e.target?.result; 
            this.imageLogoUploaded=true;
            this.imageLogoFile=file;
            this.frmAppInfo.value.imageLogo=fileName; 
            break;
          case IMAGE_TYPES.WEB_APP_LOGIN:
            this.webAppLoginLogoSource=e.target?.result;
            this.webAppLoginLogoUploaded=true;
            this.frmAppInfo.value.webAppLoginLogo=fileName; 
            this.webAppLoginLogoFile=file;
            break;
          case IMAGE_TYPES.WEB_APP_HEADER:
            this.webAppHeaderLogoSource=e.target?.result; 
            this.webAppHeaderLogoUploaded=true;
            this.frmAppInfo.value.webAppHeaderLogo=fileName; 
            this.webAppHeaderLogoFile=file;
            break; 
          case IMAGE_TYPES.IOS_CERTIFICATE:
            this.iosCertificateSource =e.target?.result; 
            this.iosCertificateUploaded=true;
            this.frmAppInfo.value.iosCertificate=fileName; 
            this.iosCertificateFile=file;
            break; 
          case IMAGE_TYPES.IOS_KEY:
            this.iosKeySource =e.target?.result; 
            this.iosKeyUploaded=true;
            this.frmAppInfo.value.iosKeyFileName=fileName; 
            this.iosKeyFile=file;
            break;   
        }
      };
      reader.readAsDataURL(fileInput.files[0]);
    }
    
  }

  async onSubmit() {
    if (!this.frmAppInfo.valid) {
      return;
    }
    const appInfoDto : UpdateAppInfoDto = {
      id: this.frmAppInfo.value.id,
      appName:this.frmAppInfo.value.appName,
      bundleId:this.frmAppInfo.value.bundleId,
      adminUrl: this.frmAppInfo.value.adminUrl,
      androidId: this.frmAppInfo.value.androidId,
      androidSenderId:this.frmAppInfo.value.androidSenderId,
      imageLogo: this.frmAppInfo.value.imageLogo,
      iosCertificate:this.frmAppInfo.value.iosCertificate,
      iosKey:this.frmAppInfo.value.iosKey,
      licenceRenewalType:this.frmAppInfo.value.licenceRenewalType,
      licenceType:this.frmAppInfo.value.licenceType,
      webAppHeaderLogo:this.frmAppInfo.value.webAppHeaderLogo,
      webAppLoginLogo:this.frmAppInfo.value.webAppLoginLogo,
      webAppUrl:this.frmAppInfo.value.webAppUrl
    };  
    const formData = new FormData();
    if(this.imageLogoFile){
      formData.append('files', this.imageLogoFile, appInfoDto.imageLogo);
    }
    if(this.webAppLoginLogoFile){
      formData.append('files', this.webAppLoginLogoFile, appInfoDto.webAppLoginLogo);
    }
    if(this.webAppHeaderLogoFile){
      formData.append('files', this.webAppHeaderLogoFile, appInfoDto.webAppHeaderLogo);
    }
    if(this.iosCertificateFile){
      formData.append('files', this.iosCertificateFile, appInfoDto.iosCertificate);
    }
    if(this.iosKeyFile){
      formData.append('files', this.iosKeyFile, appInfoDto.iosKey);
    }
    (Object.keys(appInfoDto) as (keyof UpdateAppInfoDto)[]).forEach((key) => {
      const value = appInfoDto[key];
      if (value !== undefined && value !== null) { // Ensure no invalid values are appended
        formData.append(key as string, value.toString());
      }
    });
  
    switch(this.mode){
      case this.ACTION_MODE.ADD:
        await this.createAppInfo(formData); break;
      case this.ACTION_MODE.EDIT:
        await this.updateAppInfo(formData); break;
    }  
  }

  async createAppInfo(formData : FormData){
    this.isLoading = true;
    this.appInfoService.createAppInfo(formData).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.dialogService.openAlertDialog('warning',"Create App failed",res.message);
            return;
          }
          console.log('create response:', res.data?.result);
          this.dialogService.openAlertDialog('success',"Success",`created App ${this.frmAppInfo.value.appName}`);
        },
        error: (err) => {
          console.log('error creating app.',err);
          this.snackbarService.showMessage("info",'Unable to create App.', );
        },
        complete: () => {
          this.isLoading=false;
        }
      });
  }
  async updateAppInfo(formData : FormData){
    this.isLoading = true;
    this.appInfoService.updateAppInfo(formData).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Update AppInfo failed",res.message);
          return;
        }
        console.log('update response:', res.data?.result);
        this.dialogService.openAlertDialog('success',"Success",`updated AppInfo ${this.frmAppInfo.value.deviceId}`);
        // this.location.back();
      },
      error: (err) => {
        console.log('error uploading files',err);
        this.snackbarService.showMessage("info",'Unable to update AppInfo.', );
      },
      complete: () => {
        this.isLoading=false;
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
