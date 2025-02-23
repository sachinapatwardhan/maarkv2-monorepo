import { ChangeDetectionStrategy, Component,  OnInit, signal } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { ChangePasswordDto, CreateUserDto, SelectItemDto, SingleResponseDto,  UserGeneralInfoDto, UserInfoDto } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";

import { AppInfoApiService, RolesApiService, UsersApiService } from "@bugz-mono/shared-services";
import { ACTION_MODE, PLATFORM, USER_TYPE } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { GENDER } from "../../../shared/common.enum";
import { SnackbarService } from "../../../services/snackbar.service";
import { MatTabGroup } from "@angular/material/tabs";
import { City, Country, ICity, ICountry, IState, State } from "country-state-city";

import { SharedDialogService } from "@bugz-mono/shared-web-dialogs";
import { environment } from "@bugz-mono/shared-environments";
import { AccountsService } from "../../../services/account.service";
export enum USER_FORM_MODE {
  NONE='none',
  ADD_CUSTOMER = 'add-customer',
  ADD_USER = 'add-user',
  EDIT_CUSTOMER = 'edit-customer',
  EDIT_USER = 'edit-user',
  CHANGE_PASSWORD = 'change-password',
  RESET_PASSWORD = 'reset-password',
  PROFILE='profile'
}


@Component({
  selector: 'app-add-edit-view-user',
  templateUrl:'./add-edit-view-user.component.html',
  styleUrls: ['./add-edit-view-user.component.scss'],
  changeDetection: ChangeDetectionStrategy.Default,
})
export class AddEditViewUserComponent  extends BaseEntityComponent implements OnInit {
  formMode=USER_FORM_MODE.NONE;
  isLoading=false;
  imageProfileSource?: string | ArrayBuffer | null = null;
  imageProfileFile?: File | null;
  selectedAppId?: number |null|undefined = 0;
  isDropdownDisabled: boolean = true;

  readonly passwordPanelOpenState = signal(true);

  showGeneralInfo:boolean=false;
  showChangePasswordInfo:boolean=false;
  showAccountInfo:boolean=false;

  generalInfoForm!: FormGroup;
  generalInfoDatasource?: UserGeneralInfoDto;
  
  changePasswordForm!: FormGroup;
  resetPasswordForm!: FormGroup;

  userSettingsForm!: FormGroup;
  datasource!: CreateUserDto;
  genders = GENDER;
  userTypes = USER_TYPE;
  platforms = PLATFORM;
  selectedPlatform?:string;

  selectedUser?: UserInfoDto;
  
  countriesDatasource?:ICountry[];
  selectedCountry?:ICountry;
  statesDatasource?:IState[] =[];
  selectedState?:IState;
  citiesDatasource?:ICity[] =[];
  selectedCity?:ICity;

  appsDatasource?:SelectItemDto[]=[];
 
  selectedRoles?:SelectItemDto[]|undefined = [];
  rolesDatasource?:SelectItemDto[]=[];

  constructor(
    activatedRoute: ActivatedRoute,
    router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly usersService: UsersApiService,
    private readonly rolesService: RolesApiService,
    private readonly appsService: AppInfoApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
    accountService: AccountsService,
  ) {
    super(activatedRoute,accountService);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.setForModeByURL();
    this.route.queryParams.subscribe(params => {
      this.id = params['id'];
      if(this.id){
        this.loadGeneralInfo();
        this.loadUserRoles();
      }
    });
    
    console.log('mode',this.mode);
    this.countriesDatasource = Country.getAllCountries(); // this.commonService.getCountries();
    this.loadApps();
    this.loadRoles();
    this.initForms();

    if (this.currentRole === 'Super Admin') {
      this.generalInfoForm.get('idApp')?.enable();
    } else {
      this.generalInfoForm.get('idApp')?.setValue(this.accountService.getAppId());
      this.generalInfoForm.get('idApp')?.disable();
    }
    
    

  }

  async setForModeByURL(){
    switch(this.urlLastSegment){
      case 'add-user': 
        this.mode= ACTION_MODE.ADD;   
        this.formMode= USER_FORM_MODE.ADD_USER; 
        this.showGeneralInfo=true;
        break;
      case 'add-customer': 
        this.mode= ACTION_MODE.ADD; 
        this.formMode= USER_FORM_MODE.ADD_CUSTOMER; 
        this.showGeneralInfo=true;
        break;
      case 'edit-user':
        this.formMode= USER_FORM_MODE.EDIT_USER; 
        this.mode= ACTION_MODE.EDIT;
        this.showGeneralInfo=true; 
        break;
      case 'edit-customer':
        this.formMode= USER_FORM_MODE.EDIT_CUSTOMER; 
        this.mode= ACTION_MODE.EDIT;
        this.showGeneralInfo=true; 
        break;
      case 'profile':
        this.formMode= USER_FORM_MODE.PROFILE; 
        this.mode= ACTION_MODE.EDIT;
        this.showGeneralInfo=true;
        this.showChangePasswordInfo=true; 
        break;
      case 'view': this.mode= ACTION_MODE.VIEW; break;
    }
    
  }
  async initForms(){
    if(this.mode=== ACTION_MODE.ADD){
      this.generalInfoForm = this.fb.group({
        id:[''],
        username: ['Customer 1', [Validators.required, Validators.minLength(3)]],
        email: ['customer1@itcdtracking.com', [Validators.required, Validators.email]],
        profileName: [' First Customer', [Validators.required]],
        phone: ['8888888888', [Validators.required]],
        gender: ['Male', Validators.required], 
        country: ['India', Validators.required],
        image: ['', ],
        idApp: [{ value: '', }],
        platform: ['', Validators.required],
        appVersion: ['vII', Validators.required],
        newPassword: ['', [Validators.required, Validators.minLength(4)]],
        confirmPassword: ['', [Validators.required]]
      }, { validators: this.passwordsMatch });
    }
    else{
      this.generalInfoForm = this.fb.group({
        id:[''],
        username: ['Customer 1', [Validators.required, Validators.minLength(3)]],
        email: ['customer1@itcdtracking.com', [Validators.required, Validators.email]],
        profileName: [' First Customer', [Validators.required]],
        phone: ['8888888888', [Validators.required]],
        gender: ['Male', Validators.required], 
        country: ['India', Validators.required],
        image: ['', ],
        idApp: [{ value: '', }],
        platform: ['', Validators.required],
        appVersion: ['vII', Validators.required],
      });
    }

    this.userSettingsForm = this.fb.group({
      OTP: ['', []],
      IsMobileVerify: [false,],
      Type: ['', [Validators.required]],
      // idApp: ['', [Validators.pattern(/^[0-9]{10}$/)]],
      Notification: [false, Validators.required], 
      LastLogin: ['', [Validators.required]],
      AppVersion: this.fb.array([]),
      Platform: ['', []],
      SpeedValue: ['', []],
      IsIgnition: ['', []],
      IsEmail: ['', []],
      IdleMinute:['', []],
      Amount:[0.00, []],
    });

    this.changePasswordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(4)]],
      confirmPassword: ['', [Validators.required]],
      currentPassword: ['', [Validators.required, Validators.minLength(4)]],
    }, { validators: this.passwordsMatch });

    
   
  }
  onAppChange(event: any): void {
    console.log('on app change: ',event);
    if (!this.isDropdownDisabled) {
      this.selectedAppId= event.value;
    }
  }

  isVersionReadonly(){
    return (this.mode !== ACTION_MODE.ADD) ? true:false; 
  }
  isPlatformDisabled(){
    return (this.mode!== ACTION_MODE.ADD) ? true:false; 
  }
  loadUserRoles(){
    this.usersService.getOne(this.id).subscribe({
      next: (res) => {
        console.log('Response:', res);
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message);
        }
        this.selectedUser = res.data?.result;
        this.selectedRoles = res.data?.result?.roles;
      },
      error: (err) => {
        return this.snackbarService.showMessage('error',"Unable to get roles.");
      }
    });
  }

  loadGeneralInfo(){
    this.usersService.getGeneralInfo(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message);
        }
        this.generalInfoDatasource = res.data?.result;
        this.populateGeneralInfoFromDatasource();
      },
      error: (err) => {
        return this.snackbarService.showMessage('error',"Unable to get roles.");
      }
    });
  }
  loadApps(){
    this.appsService.getList().subscribe({
      next: (res) => {
        // console.log('apps:', res.data?.result?? [])
        return this.appsDatasource = res.data?.result?? [];
      },
      error: (err) => {
        return this.snackbarService.showMessage('error','Unable to get apps.');
      }
    });
  }
  loadRoles(){
    this.rolesService.getList().subscribe({
      next: (res) => {
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message);
        }
        return this.rolesDatasource = res.data?.result?? [];
      },
      error: (err) => {
        return this.snackbarService.showMessage('error',"Unable to get roles.");
      }
    });
  }
  remove(role: SelectItemDto): void {
    this.selectedRoles = this.selectedRoles?.filter(r => r.id !== role.id);
  }
  selectRole(id?: number ): void {
    const selectedRole = this.selectedRoles?.find(role => role.id === id);
    if (!selectedRole) {
      const newRole=this.rolesDatasource?.find(role => role.id === id);
      if(newRole){
        this.selectedRoles?.push(newRole);
      }
    }
  }
  
  passwordsMatch(group: FormGroup) {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { notMatching: true };
  }
  getPlatform(){
    return this.generalInfoForm.get('platform')?.value;
  }
  populateGeneralInfoFromDatasource(){
    this.generalInfoForm.patchValue({
      id: this.generalInfoDatasource?.id,
      username: this.generalInfoDatasource?.username,
      email: this.generalInfoDatasource?.email,
      profileName: this.generalInfoDatasource?.profileName,
      phone: this.generalInfoDatasource?.phone,
      gender: this.generalInfoDatasource?.gender,
      country: this.generalInfoDatasource?.country,
      image: this.generalInfoDatasource?.image,
      roles: this.generalInfoDatasource?.roleNames,
      idApp: this.generalInfoDatasource?.idApp,
      platform: this.generalInfoDatasource?.platform,
      appVersion: this.generalInfoDatasource?.appVersion,
      lastLogin: this.generalInfoDatasource?.lastLogin,
    });
    this.selectedPlatform = this.generalInfoDatasource?.platform;
    if(this.generalInfoDatasource?.image){
      const logoFile =`${environment.appImageUrl}${this.generalInfoDatasource?.image}`
      this.imageProfileSource =logoFile;
    }
    if(this.generalInfoDatasource?.country){
      this.selectedCountry = this.countriesDatasource?.find(country => country.name === this.generalInfoDatasource?.country);
      this.statesDatasource = State.getStatesOfCountry(this.selectedCountry?.isoCode);
    }
    
  }

  goToNextTab(tabGroup: MatTabGroup): void {
    if (tabGroup.selectedIndex !== null && tabGroup.selectedIndex < tabGroup._tabs.length - 1) {
      tabGroup.selectedIndex++;
    }
  }
 
  onCountryChange(event: any): void {
    this.selectedCountry = this.countriesDatasource?.find(
      country => country.name === event.value
    );
    this.statesDatasource = State.getStatesOfCountry(this.selectedCountry?.isoCode as string);
    console.log(`phone code: ${this.selectedCountry}`);
  }
  onStateChange(event: any): void {
    this.selectedState = this.statesDatasource?.find(
      state => state.name === event.value
    );
    this.citiesDatasource = City.getCitiesOfState(this.selectedCountry?.isoCode as string, this.selectedState?.isoCode as string );
  }
  onCityChange(event: any): void {
    this.selectedCity = this.citiesDatasource?.find(
      city => city.name === event.value
    );
  }
  onPlatformChange(event: any): void {
    this.selectedPlatform = event.value;
  }
  
  getCountryFlag(isoCode?:string){
    return this.commonService.getCountryFlag(isoCode);
  }

  async onFileSelected(event: Event) {
    const fileInput = event.target as HTMLInputElement;
    if (fileInput.files && fileInput.files[0]) {
      const file = fileInput.files[0];
      const fileName = file.name; 
      console.log(`Selected file: ${fileName}`);
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imageProfileSource = e.target?.result; 
        this.imageProfileFile= file;
        this.generalInfoForm.patchValue({
          image: fileName,
        });
        console.log('profile image file:', this.generalInfoForm.value.image);
      };
      reader.readAsDataURL(file);
    }
    
    
  }
  async onGeneralInfoSubmit() {
      if (!this.generalInfoForm.valid) {
        return;
      }
      const generalInfoDto : UserGeneralInfoDto = {
        id: this.id,
        username: this.generalInfoForm.value.username,
        email: this.generalInfoForm.value.email,
        profileName: this.generalInfoForm.value.profileName,
        phone: this.generalInfoForm.value.phone,
        gender: this.generalInfoForm.value.gender,
        country: this.generalInfoForm.value.country,
        image: this.generalInfoForm.value.image,
        idApp: this.generalInfoForm.value.idApp,
        platform: this.generalInfoForm.value.platform,
        appVersion: this.generalInfoForm.value.appVersion,
      };
      if (this.generalInfoForm.get('idApp')?.disabled) {
        generalInfoDto.idApp = this.accountService.getAppId();
      } 
      switch(this.formMode){
        case USER_FORM_MODE.ADD_CUSTOMER:
          generalInfoDto.password= this.generalInfoForm.value.newPassword;
          generalInfoDto.defaultRoleId=3; break;
      
      }
      console.log('general info dto:', generalInfoDto);  
      const formData = new FormData();
      if(this.imageProfileFile){
        formData.append('files', this.imageProfileFile, generalInfoDto.image as string);
      }
      (Object.keys(generalInfoDto) as (keyof UserGeneralInfoDto)[]).forEach((key) => {
        const value = generalInfoDto[key];
        if (value !== undefined && value !== null) { // Ensure no invalid values are appended
          formData.append(key as string, value.toString());
        }
      });
      console.log('form data:', formData);  
      switch(this.mode){
        case this.ACTION_MODE.ADD:
          await this.createGeneralInfo(formData); break;
        case this.ACTION_MODE.EDIT:
          await this.updateGeneralInfo(formData); break;
      }  
  }
  async createGeneralInfo(formData : FormData){
    this.isLoading = true;
    this.usersService.createGeneralInfo(formData).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.dialogService.openAlertDialog('warning',"Create User failed",res.message);
            return;
          }
          console.log('create response:', res.data?.result);
          this.dialogService.openAlertDialog('success',"Success",`created  ${this.generalInfoForm.value.username}`);
        },
        error: (err) => {
          console.log('error creating app.',err);
          this.snackbarService.showMessage("info",'Unable to create User/Customer.', );
        },
        complete: () => {
          this.isLoading=false;
        }
      });
  }
  async updateGeneralInfo(formData : FormData){
    this.isLoading = true;
    this.usersService.updateGeneralInfo(formData).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.dialogService.openAlertDialog('warning',"Update User failed",res.message);
          return;
        }
        console.log('update response:', res.data?.result);
        this.dialogService.openAlertDialog('success',"Success",`updated User ${this.generalInfoForm.value.username}`);
        // this.location.back();
      },
      error: (err) => {
        console.log('error uploading files',err);
        this.snackbarService.showMessage("info",'Unable to update User.', );
      },
      complete: () => {
        this.isLoading=false;
      }
    });
  }
  async verify(): Promise<boolean> {
    if (this.mode== ACTION_MODE.ADD) {
      // const userIsUnique = await this.checkForUniqueUserName();
      // if (userIsUnique.data.resultCount) {
      //   // this.openAlertDialog('Username already exists');
      //   return false;
      // }
    }
    return true;
  }
  isLoggedInUser(){
    return (this.accountService.getUserId()=== this.generalInfoDatasource?.id);
  }
  
  async cancel() {
    this.location.back();
  }
  
  // Check if a permission is selected
  isSelected(role: any): boolean {
    return (
      this.selectedRoles?.findIndex((control) => control.id === role.id) !== -1
    );
  }
  async updateRoles(){
    try {
      this.selectedUser = {
        ...this.selectedUser, // Spread existing properties
        roles: [...(this.selectedRoles || [])], // Replace roles with a new array
      };      
      this.usersService.updateUseRoles(this.selectedUser).subscribe({
        next: (res) => {
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message);
        }
        return this.snackbarService.showMessage('success',"roles updated.");
      },
      error: (err) => {
        return this.snackbarService.showMessage('error',"Unable to get roles.");
      }
      });
    } catch (error) {
      console.log(error);
    }
  }
  async onChangePasswordFormSubmit(){
    if (!this.changePasswordForm.valid) {
      return;
    }
    const updatePasswordDto : ChangePasswordDto = {
      id: this.id,
      newPassword: this.changePasswordForm.value.newPassword,
      currentPassword : this.changePasswordForm.value.currentPassword
    };
    console.log('general info dto:', updatePasswordDto);  
    this.isLoading = true;
    this.usersService.changePassword(updatePasswordDto).subscribe(
    {
      next: (res : SingleResponseDto<any>) => {
        if (!res.success) {
          this.snackbarService.showMessage("error",res.message);
          return;
        }
        console.log('update password response:', res);
        this.snackbarService.showMessage("success",'success','Password changed.',);
      },
      error: (err) => {
        console.log('error uploading files',err);
        this.snackbarService.showMessage("info",'Unable to update password.', );
      },
      complete: () => {
        this.isLoading=false;
      }
    });
  }

  async onResetPasswordFormSubmit(){
    // if (!this.changePasswordForm.valid) {
    //   return;
    // }
    // const updatePasswordDto : ChangePasswordDto = {
    //   id: this.id,
    //   newPassword: this.changePasswordForm.value.newPassword,
    // };
    // console.log('general info dto:', updatePasswordDto);  
    // this.isLoading = true;
    // this.usersService.updatePassword(updatePasswordDto).subscribe(
    // {
    //   next: (res : SingleResponseDto<any>) => {
    //     if (!res.success) {
    //       this.snackbarService.showMessage("success",res.message);
    //       return;
    //     }
    //     console.log('update password response:', res);
    //     this.snackbarService.showMessage("success",'updated Password.');
    //   },
    //   error: (err) => {
    //     console.log('error uploading files',err);
    //     this.snackbarService.showMessage("info",'Unable to update User.', );
    //   },
    //   complete: () => {
    //     this.isLoading=false;
    //   }
    // });
  }


}
