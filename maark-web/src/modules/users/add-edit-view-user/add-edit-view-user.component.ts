import { ChangeDetectionStrategy, Component, computed, inject, model, OnInit, signal } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { CreateUserDto, SelectItemDto, UserGeneralInfoDto, UserInfoDto } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { AppInfoApiService, RolesApiService, UsersApiService } from "@bugz-mono/shared-services";
import { ACTION_MODE, PLATFORM, USER_TYPE } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { GENDER } from "../../../shared/common.enum";
import { SnackbarService } from "../../../services/snackbar.service";
// import {LiveAnnouncer} from '@angular/cdk/a11y';
import {COMMA, ENTER} from '@angular/cdk/keycodes';
import { LiveAnnouncer } from "@angular/cdk/a11y";
import { MatChipInputEvent } from "@angular/material/chips";
import { MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import { platform } from "os";
import { MatTabGroup } from "@angular/material/tabs";
import { City, Country, ICity, ICountry, IState, State } from "country-state-city";
import { isContext } from "vm";

@Component({
  selector: 'app-add-edit-view-user',
  templateUrl:'./add-edit-view-user.component.html',
  styleUrls: ['./add-edit-view-user.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddEditViewUserComponent  extends BaseEntityComponent implements OnInit {
  
  previewImage: string | ArrayBuffer | null = null;
  generalInfoForm!: FormGroup;
  generalInfoDatasource?: UserGeneralInfoDto;

  userSettingsForm!: FormGroup;
  datasource!: CreateUserDto;
  genders = GENDER;
  userTypes = USER_TYPE;
  platforms = PLATFORM;
  selectedPlatform?:string;
  
  countriesDatasource?:ICountry[];
  selectedCountry?:ICountry;
  statesDatasource?:IState[] =[];
  selectedState?:IState;
  citiesDatasource?:ICity[] =[];
  selectedCity?:ICity;

  appsDatasource?:SelectItemDto[]=[];
 
  selectedRoles?:SelectItemDto[] = [];
  rolesDatasource?:SelectItemDto[]=[];

  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly usersService: UsersApiService,
    private readonly rolesService: RolesApiService,
    private readonly appsService: AppInfoApiService,
    private readonly commonService: CommonService,
  ) {
    super(activatedRoute);
  }

  ngOnInit(): void {
    this.countriesDatasource = Country.getAllCountries(); // this.commonService.getCountries();
    this.loadApps();
    this.loadRoles();
    this.initForms();
    if(this.id){
      this.loadGeneralInfo();
    }
    console.log('countries: ', this.countriesDatasource);
  }

  loadGeneralInfo(){
    this.usersService.getGeneralInfo(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message);
        }
        console.log('general info:', res.data?.result)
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
        console.log('apps:', res.data?.result?? [])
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
        console.log('roles:', res.data?.result?? [])
        return this.rolesDatasource = res.data?.result?? [];
      },
      error: (err) => {
        return this.snackbarService.showMessage('error',"Unable to get roles.");
      }
    });
  }
  
  remove(role: SelectItemDto): void {
    this.selectedRoles = this.selectedRoles?.filter(r => r.id === role.id);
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

  async initForms(){
    this.generalInfoForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      profileName: ['', [Validators.required]],
      phone: ['', [Validators.pattern(/^[0-9]{10}$/)]],
      gender: [this.genders.Male, Validators.required], 
      country: [[]],
      image: [''],
      roles: this.fb.array([]),
      idApp: [''],
      platform: [''],
      appVersion: [''],
      lastLogin: [''],
    });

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

  }

  getPlatform(){
    return this.generalInfoForm.get('platform')?.value;
  }
  populateGeneralInfoFromDatasource(){
    this.generalInfoForm.patchValue({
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
    if(this.generalInfoDatasource?.country){
      this.selectedCountry = this.countriesDatasource?.find(country => country.name === this.generalInfoDatasource?.country);
      this.statesDatasource = State.getStatesOfCountry(this.selectedCountry?.isoCode);
    }
    
    console.log('patched general info form:', this.generalInfoForm);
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
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.previewImage = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }
  
  submitGeneralInfo() {
    if (this.generalInfoForm.valid) {
      const formValue = this.generalInfoForm.value;
      // const selectedRoles = formValue.roles
      // .map((checked: boolean, i: number) => (checked ? this.rolesDatasource[i] : null))
      // .filter((role: string | null) => role !== null);
      // const selectedRoles = formValue.roles
      // .map((checked: boolean, i: number) => (checked ? this.rolesDatasource[i] : null))
      // .filter((role: { id: number; name: string } | null) => role !== null);

      // console.log('Selected Roles:', selectedRoles);
    }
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
  
  async cancel() {
    this.location.back();
  }
  // Getter for selectedPermissions FormArray
  
  
  // Check if a permission is selected
  isSelected(role: any): boolean {
    return (
      this.selectedRoles?.findIndex((control) => control.id === role.id) !== -1
    );
  }

  
}
