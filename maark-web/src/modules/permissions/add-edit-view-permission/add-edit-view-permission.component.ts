import { ChangeDetectionStrategy, ChangeDetectorRef, Component,  OnInit, } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { PermissionInfoDto, RoleInfoDto, SelectItemDto, SingleResponseDto, } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { AppInfoApiService, PermisionsApiService, RolesApiService, } from "@bugz-mono/shared-services";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { MatSelectChange } from "@angular/material/select";
import { DialogService } from "../../../services/dialog.service";
import { AccountsService } from "../../../services/account.service";

@Component({
  selector: 'app-add-edit-view-permission',
  templateUrl:'./add-edit-view-permission.component.html',
  styleUrls: ['./add-edit-view-permission.component.scss'],
  changeDetection: ChangeDetectionStrategy.Default,
})

export class AddEditViewPermissionComponent  extends BaseEntityComponent implements OnInit {
  isLoading=false;
  permissionForm!: FormGroup;
  datasource!: PermissionInfoDto;
  distinctTags?:string[]=[];
  searchText= '';
  
  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly permissionsService: PermisionsApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: DialogService,
    private cdr: ChangeDetectorRef,
    accountService: AccountsService
 
  ) {
    super(activatedRoute,accountService);
  }

 override ngOnInit(): void {
    this.initForms();
    if(this.id){
      this.LoadData();
    }
  }
  
  async LoadData(){
    if(!this.id){
      return;
    }
    this.permissionsService.getOne(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('warning',"Failure",res.message);
        }
        console.log('response :', res);
        this.datasource =res.data?.result as PermissionInfoDto;
        this.populatePermissionInfoFromDatasource();
      },
      error: (err) => {
        console.log(err);
        this.snackbarService.showMessage('error',"Error",err.message);
      },
      complete: () => {
        this.snackbarService.showMessage("success",'Permission fetch completed.', );
      },
    });
  }
  
  
  async initForms(){
    this.permissionForm = this.fb.group({
      id:[''],
      code: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
    });
  }
  async populatePermissionInfoFromDatasource(){
    this.permissionForm.patchValue({
      id: this.datasource?.id,
      code: this.datasource?.code,
      description: this.datasource?.description,
    });
  }

  async onSubmit() {
      if (!this.permissionForm.valid) {
        return;
      }
      this.dialogService.confirm({
        title: 'Confirm',
        titleIcon:'warning',
        message: `Are you sure to save changes?`,
        confirmText: 'Yes',
        cancelText: 'Cancel'
      })
      .subscribe(result => {
        if (result) {
          const permissionInfoDto : PermissionInfoDto = {
            id: this.id,
            code: this.permissionForm.value.code,
            description: this.permissionForm.value.description,
          };
          switch(this.mode){
            case this.ACTION_MODE.ADD:
              this.createPermission(permissionInfoDto); break;
            case this.ACTION_MODE.EDIT:
              this.updatePermission(permissionInfoDto); break;
          }
          // this.cdr.detectChanges();
        }
      });
        
    }
  
  async createPermission(dto : PermissionInfoDto){
    this.isLoading = true;
    this.permissionsService.create(dto).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage('warning',"Create Role failed",res.message);
            return;
          }
          console.log('create response:', res.data?.result);
          this.snackbarService.showMessage('success',"Success",`created role ${this.permissionForm.value.name}`);
        },
        error: (err) => {
          console.log('error creating role.',err);
          this.snackbarService.showMessage("info",'Unable to create role.', );
        },
        complete: () => {
          this.isLoading=false;
        }
      });
  }

  async updatePermission(dto : PermissionInfoDto){
    this.isLoading = true;
    this.permissionsService.update(dto).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage('warning',"Update Permission failed",res.message);
            return;
          }
          console.log('create response:', res.data?.result);
          this.snackbarService.showMessage('success',"Success",`updated permission ${this.permissionForm.value.name}`);
        },
        error: (err) => {
          console.log('error creating role.',err);
          this.snackbarService.showMessage("info",'Unable to update permission.', );
        },
        complete: () => {
          this.isLoading=false;
        }
      });
  }
  
  async cancel() {
    this.location.back();
  }
  async onReset(){
    if(this.id)  await this.LoadData(); 
    
  }
  
  
  
}
