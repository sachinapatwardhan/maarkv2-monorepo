import { ChangeDetectionStrategy, ChangeDetectorRef, Component,  OnInit, } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { RoleInfoDto, SelectItemDto, SingleResponseDto, } from "@bugz-mono/shared-dtos";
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
import { ACTION_MODE } from "maark-web/src/shared/common.enum";

@Component({
  selector: 'app-add-edit-view-role',
  templateUrl:'./add-edit-view-role.component.html',
  styleUrls: ['./add-edit-view-role.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddEditViewRoleComponent  extends BaseEntityComponent implements OnInit {
  isLoading=false;
  roleForm!: FormGroup;
  datasource!: RoleInfoDto;
  selectedPermissions?: SelectItemDto[] | undefined = [];
  permissionsDatasource?:SelectItemDto[]=[];
  distinctTags?:string[]=[];
  selectedPermissionIDs:any[]=[];
  searchText= '';
  filteredPermissions?:SelectItemDto[]=[];

  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly rolesService: RolesApiService,
    private readonly permissionsService: PermisionsApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: DialogService,
    private cdr: ChangeDetectorRef,
    accountService : AccountsService
 
  ) {
    super(activatedRoute, accountService);
  }

 override ngOnInit(): void {
    super.ngOnInit();
    if(this.hasPermission('ROLES.CREATE')){
      this.addFlag = true;
      this.mode= ACTION_MODE.ADD;
    }
    if(this.hasPermission('ROLES.VIEW')){
      this.addFlag = true;
      this.mode= ACTION_MODE.VIEW;
    }
    if(this.hasPermission('ROLES.UPDATE')){
      this.addFlag = true;
      this.mode= ACTION_MODE.EDIT;
    }
    console.log('ID: ',this.id)

    this.showContent= (this.addFlag===true || this.editFlag===true || this.viewFlag===true)? true:false;
    if(this.showContent===false) return;

    this.loadPermissions();
    this.initForms();
    if(this.id){
      this.LoadData();
      this.populateRoleInfoFromDatasource();
    }
  }
  
  loadPermissions(){
    this.permissionsService.getList().subscribe({
      next: (res) => {
        if (!res.success) {
          return this.snackbarService.showMessage("error", res.message);
        }
        console.log('permissions:', res.data?.result?? []);
        this.permissionsDatasource = res.data?.result?? [];
        this.permissionsDatasource?.forEach(item => {
          item.selected = false;
        });
        this.filterPermissions();
        console.log('tags:',this.distinctTags);
        return;
        
      },
      error: (err) => {
        return this.snackbarService.showMessage('error',`Unable to get permissions.${err}`);
      }
    });
  }
  async LoadData(){
    if(!this.id){
      return;
    }
    this.rolesService.getOne(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('warning',"Failure",res.message);
        }
        this.datasource =res.data?.result as RoleInfoDto;
        // this.distinctTags = Array.from(
        //   new Set(this.datasource.permissions?.map(permission => permission.tag))
        // );
        this.datasource?.permissions?.forEach(item => {
          item.selected = true;
        });
        console.log('datasource:',this.datasource);
        this.populateRoleInfoFromDatasource();
      },
      error: (err) => {
        console.log(err);
        this.snackbarService.showMessage('error',"Error",err.message);
      },
      complete: () => {
        this.snackbarService.showMessage("success",'App fetch completed.', );
      },
    });
  }
  filterPermissions(): SelectItemDto[]|undefined {
    this.filteredPermissions = this.permissionsDatasource?.filter(permission =>
      permission.name?.toLowerCase().includes(this.searchText.toLowerCase()) && 
      !this.selectedPermissions?.some(selected => selected.name === permission.name)
    );
    return this.filteredPermissions;
    // return permissions.filter(permission => 
    //   permission.name === searchName && 
    //   !selectedPermissions.some(selected => selected.name === permission.name)
    // );
  }
  async refreshPermissions(){
    this.distinctTags = Array.from(
      new Set(this.selectedPermissions?.map(permission => permission.tag))
    ).sort((a, b) => a.localeCompare(b));
  }
  removePermission(permission: SelectItemDto): void {
    this.selectedPermissions = this.selectedPermissions?.filter(r => r.id !== permission.id);
    this.refreshPermissions();
  }
  removePermissionGroup(group: string): void {
    this.dialogService.confirm({
      title: 'Confirm Deletion',
      titleIcon:'warning',
      message: `Are you sure to delete all permissions for ${group} group?`,
      confirmText: 'Delete all',
      cancelText: 'Cancel'
    })
    .subscribe(result => {
      if (result) {
        this.selectedPermissions = this.selectedPermissions?.filter(permission => !permission.name?.includes(group));
        this.refreshPermissions();
        // this.cdr.detectChanges();
      }
    });
  }

  selectPermission(id?: any ): void {
    console.log('selectedid:',this.id); // array of selected item IDs
    const selectedPermission = this.selectedPermissions?.find(permission => permission.id === id);
    if (!selectedPermission) {
      const newPermission=this.permissionsDatasource?.find(permission => permission.id === id);
      if(newPermission){
        newPermission.selected=true;
        this.selectedPermissions?.push(newPermission);
      }
    }
  }
  onSelectionChange(event: MatSelectChange) {
    this.selectedPermissionIDs=event.value as number[];
    for (const index in event.value) {
      this.selectPermission(event.value[index]);
    }
    this.refreshPermissions();
    
  }
  onSearchChange() {
    // this.filteredPermissions = this.permissionsDatasource?.filter(permission =>
    //   permission.name?.toLowerCase().includes(this.searchText.toLowerCase()) && 
    //   !this.selectedPermissions?.some(selected => selected.name === permission.name)
    // );
  }
  searchClosed(){
    this.searchText="";
  }

  filterPermissionsByTag(tag: string): any[]|undefined {
    const filteredPermissions=this.selectedPermissions?.filter(permission => permission.tag === tag);
    // console.log(`filter permission for ${tag}:`, filteredPermissions);
    return filteredPermissions;
  }
  async initForms(){
    this.roleForm = this.fb.group({
      id:[''],
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      country: [''],
    });
  }
  populateRoleInfoFromDatasource(){
    this.roleForm.patchValue({
      id: this.datasource?.id,
      name: this.datasource?.name,
      description: this.datasource?.description,
      country: this.datasource?.country,
    });
    this.selectedPermissions = this.datasource?.permissions;
    this.refreshPermissions();
  }

  async onSubmit() {
      if (!this.roleForm.valid) {
        return;
      }
      this.dialogService.confirm({
        title: 'Confirm Deletion',
        titleIcon:'warning',
        message: `Are you sure to save changes?`,
        confirmText: 'Yes',
        cancelText: 'Cancel'
      })
      .subscribe(result => {
        if (result) {
          const roleInfoDto : RoleInfoDto = {
            id: this.id,
            name: this.roleForm.value.name,
            description: this.roleForm.value.description,
            country: this.roleForm.value.country,
            permissions: [...(this.selectedPermissions || [])]
          };
          switch(this.mode){
            case this.ACTION_MODE.ADD:
              this.createRole(roleInfoDto); break;
            case this.ACTION_MODE.EDIT:
              this.updateRole(roleInfoDto); break;
          }
          // this.cdr.detectChanges();
        }
      });
        
    }
  
  async createRole(dto : RoleInfoDto){
    this.isLoading = true;
    this.rolesService.create(dto).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage('warning',"Create Role failed",res.message);
            return;
          }
          console.log('create response:', res.data?.result);
          this.snackbarService.showMessage('success',"Success",`created role ${this.roleForm.value.name}`);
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

  async updateRole(dto : RoleInfoDto){
    this.isLoading = true;
    this.rolesService.update(dto).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage('warning',"Update Role failed",res.message);
            return;
          }
          // console.log('create response:', res.data?.result);
          this.LoadData();
          this.snackbarService.showMessage('success',"Success",`updated role ${this.roleForm.value.name}`);
        },
        error: (err) => {
          console.log('error creating role.',err);
          this.snackbarService.showMessage("info",'Unable to update role.', );
        },
        complete: () => {
          this.isLoading=false;
        }
      });
  }
  
  async cancel() {
    this.location.back();
  }
  
  // Check if a permission is selected
  isSelected(permission: any): boolean {
    return (
      this.selectedPermissions?.findIndex((control) => control.id === permission.id) !== -1
    );
  }
  
}
