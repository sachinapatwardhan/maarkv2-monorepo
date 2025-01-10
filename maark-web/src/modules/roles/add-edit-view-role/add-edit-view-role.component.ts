import { Component, OnInit } from "@angular/core";

import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { RoleInfoDto,  } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";

import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { RolesApiService } from "@bugz-mono/shared-services";
import { ACTION_MODE } from "../../../shared/common.enum";
import { Location } from '@angular/common'

export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other'
}

@Component({
  selector: 'app-add-edit-viewrole',
  templateUrl: './add-edit-view-role.component.html',
  styleUrls: ['./add-edit-view-role.component.scss'],
})
export class AddEditViewRoleComponent  extends BaseEntityComponent implements OnInit{
  ACTION_MODE= ACTION_MODE;
  roleForm!: FormGroup;
  datasource!: RoleInfoDto;
  
  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly rolesService: RolesApiService,
  ) {
    super(activatedRoute);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.initForm();
    
    if(this.id){
      this.LoadData();
    }
  }

  async initForm(){
    this.roleForm = this.fb.group({
      RoleName: ['', [Validators.required, Validators.minLength(3)]],
      Description: ['', [Validators.required]],
      Country: [''],
    });
  }

  LoadData(){
    this.rolesService.getOne(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          return this.openSnackBar(res.message, "Error");
        }
        this.reapplyDataSource(res.data?.result);
      },
      error: (err) => {
        this.openSnackBar('Unable to get roles. Maybe connectivity issue.'+ err, "API Error");
      },
      // complete: () => {
      // },
    });
  }

  reapplyDataSource(res?: RoleInfoDto): void {
    this.roleForm.patchValue({
      RoleName: res?.RoleName,
      Description: res?.Description,
      Country: res?.Country,
    });
  }
  
  onSubmit() {
    if (this.roleForm.valid) {
      console.log('Form Data:', this.roleForm.value);
    }
  }

  async verify(): Promise<boolean> {
    if (this.mode== ACTION_MODE.ADD) {
      const roleIsUnique = await this.checkForUniqueUserName();
      if (roleIsUnique.data.resultCount) {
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


  
}
