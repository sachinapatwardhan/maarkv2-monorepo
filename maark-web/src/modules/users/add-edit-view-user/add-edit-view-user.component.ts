import { Component, OnInit } from "@angular/core";

import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { CreateUserDto, UserInfoDto } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";

import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { UsersApiService } from "@bugz-mono/shared-services";
import { ACTION_MODE, USER_TYPE } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { GENDER } from "../../../shared/common.enum";
import { SnackbarService } from "../../../services/snackbar.service";



@Component({
  selector: 'app-add-edit-view-user',
  templateUrl:'./add-edit-view-user.component.html',
  styleUrls: ['./add-edit-view-user.component.scss'],
})
export class AddEditViewUserComponent  extends BaseEntityComponent implements OnInit {
  
  generalInfoForm!: FormGroup;
  userSettingsForm!: FormGroup;
  datasource!: CreateUserDto;
  genders = GENDER;
  userTypes = USER_TYPE;
  countriesDatasource:{id:number,name:string}[] =[];
  rolesDatasource = [
    { id: 1, name: 'Admin' },
    { id: 2, name: 'Sysadmin' },
    { id: 3, name: 'Execitive' },
    { id: 4, name: 'Manager' },
    { id: 5, name: 'Dealer' },
    { id: 6, name: 'Agent' },
    { id: 7, name: 'Others' },
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly usersService: UsersApiService,
    private readonly commonService: CommonService,
  ) {
    super(activatedRoute);
  }

  ngOnInit(): void {
    this.countriesDatasource = this.commonService.getAllCountries();
    this.initForms();
    if(this.id){
      this.LoadData();
    }
    console.log('countries: ', this.countriesDatasource);
    this.addRolesToForm();
  }
  
  async initForms(){
    this.generalInfoForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      profileName: ['', [Validators.required]],
      phone: ['', [Validators.pattern(/^[0-9]{10}$/)]],
      gender: [this.genders.Male, Validators.required], 
      country: [[]],
      roles: this.fb.array([]),
    });

    this.userSettingsForm = this.fb.group({
      OTP: ['', []],
      IsMobileVerify: [false,],
      Type: ['', [Validators.required]],
      idApp: ['', [Validators.pattern(/^[0-9]{10}$/)]],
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
  get rolesFormArray(): FormArray {
    return this.generalInfoForm.get('roles') as FormArray;
  }
  addRolesToForm() {
    this.rolesDatasource.forEach(() => {
      this.rolesFormArray.push(this.fb.control(false)); // Add a checkbox for each role
    });
  }
  LoadData(){
    this.usersService.getOne(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          return this.snackbarService.showMessage("error",res.message,);
        }
        this.reapplyDataSource(res.data?.result);
      },
      error: (err) => {
        this.snackbarService.showMessage("error",'Unable to get users.',);
      },
      // complete: () => {
      //   this.openSnackBar('User fetch completed.', "Success");
      // },
    });
  }

  reapplyDataSource(res?: UserInfoDto): void {
    this.generalInfoForm.patchValue({
      name: res?.username,
      email: res?.email,
      profileName: res?.profileName,
      phone: res?.phone,
      gender:res?.gender
    });
  }
  
  onSubmit() {
    if (this.generalInfoForm.valid) {
      const formValue = this.generalInfoForm.value;
      // const selectedRoles = formValue.roles
      // .map((checked: boolean, i: number) => (checked ? this.rolesDatasource[i] : null))
      // .filter((role: string | null) => role !== null);
      const selectedRoles = formValue.roles
      .map((checked: boolean, i: number) => (checked ? this.rolesDatasource[i] : null))
      .filter((role: { id: number; name: string } | null) => role !== null);

      console.log('Selected Roles:', selectedRoles);
    }
  }

  async verify(): Promise<boolean> {
    if (this.mode== ACTION_MODE.ADD) {
      const userIsUnique = await this.checkForUniqueUserName();
      if (userIsUnique.data.resultCount) {
        // this.openAlertDialog('Username already exists');
        return false;
      }
    }
    return true;
  }

  async checkForUniqueUserName(): Promise<any> {
    // return this.httpClient
    //   .post<any>(`${environment.baseApiUrl}/users/getQuery`, null, {
    //     params: {
    //       filter: `username||$eq||${this.dataSource.username};isDeleted||$eq||0`,
    //     },
    //   })
    //   .toPromise();
    // .pipe(
    //   concatMap((res) => {
    //     if (!res.success) {
    //       // return this.utilsService.showAlert(res.message, res.errors);
    //       return this.openAlertApiDialog(res.message, res.errors);
    //     }

    //     if (res.data.resultCount) {
    //       this.errorFlag = true;

    //       this.openAlertDialog(`Username already exists`).subscribe({
    //         next: (value) => {
    //           this.userName.focus();
    //         },
    //       });

    //       this.saveButtonDisabledValue = true;
    //       return of(null);
    //     } else {
    //       this.saveButtonDisabledValue = false;
    //     }

    //     return of(null);
    //   }),
    //   catchError((err) => {
    //     const defaultMessage =
    //       'Unable to get users. Maybe connectivity issue?';

    //     const message =
    //       err instanceof HttpErrorResponse
    //         ? defaultMessage
    //         : typeof err === 'object'
    //         ? err.message
    //         : err ?? defaultMessage;

    //     // return this.utilsService.showAlert(message);
    //     return this.openAlertDialog(message);
    //   })
    // )
    // .subscribe();
  }
  
  async cancel() {
    this.location.back();
  }
  // Getter for selectedPermissions FormArray
  get selectedRoles(): FormArray {
    return this.generalInfoForm.get('roles') as FormArray;
  }

  onRoleChange(role: any, event: any) {
    if (event.checked) {
      this.selectedRoles.push(role);
    } else {
      const index = this.selectedRoles.controls.findIndex((ctrl) => ctrl.value === role);
      this.selectedRoles.removeAt(index);
    }
  }
  
  // Check if a permission is selected
  isSelected(role: any): boolean {
    return (
      this.selectedRoles.controls.findIndex((control) => control.value.id === role.id) !== -1
    );
  }

  


  
}
