import { ChangeDetectionStrategy, ChangeDetectorRef, Component,  OnInit, } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { SingleResponseDto, TelCompanyInfoDto, } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { PermisionsApiService, TelCompanyApiService,  } from "@bugz-mono/shared-services";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { MatSelectChange } from "@angular/material/select";
import { DialogService } from "../../../services/dialog.service";

@Component({
  selector: 'app-add-edit-view-telcompany',
  templateUrl:'./add-edit-view-telcompany.component.html',
  styleUrls: ['./add-edit-view-telcompany.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class AddEditViewTelCompanyComponent  extends BaseEntityComponent implements OnInit {
  isLoading=false;
  telCompanyForm!: FormGroup;
  datasource!: TelCompanyInfoDto;
  distinctTags?:string[]=[];
  searchText= '';
  
  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly telCompanyService: TelCompanyApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: DialogService,
    private cdr: ChangeDetectorRef
 
  ) {
    super(activatedRoute);
  }

  ngOnInit(): void {
    this.initForms();
    if(this.id){
      this.LoadData();
    }
  }
  
  async LoadData(){
    if(!this.id){
      return;
    }
    this.telCompanyService.getOne(this.id).subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('warning',"Failure",res.message);
        }
        console.log('response :', res);
        this.datasource =res.data?.result as TelCompanyInfoDto;
        this.populateInfoFromDatasource();
      },
      error: (err) => {
        console.log(err);
        this.snackbarService.showMessage('error',"Error",err.message);
      },
      complete: () => {
        this.snackbarService.showMessage("success",'TelCompany fetch completed.', );
      },
    });
  }
  
  
  async initForms(){
    this.telCompanyForm = this.fb.group({
      id:[''],
      name: ['', [Validators.required, Validators.minLength(3)]],
      apiKey: [''],
      subscriptionPackage: [''],
    });
  }
  async populateInfoFromDatasource(){
    this.telCompanyForm.patchValue({
      id: this.datasource?.id,
      name: this.datasource?.name,
      apiKey: this.datasource?.apiKey,
      subscriptionPackage:this.datasource?.subscriptionPackage
    });
  }

  async onSubmit() {
      if (!this.telCompanyForm.valid) {
        return;
      }
      this.dialogService.confirm({
        title: 'Confirm',
        message: `Are you sure to save changes?`,
        confirmText: 'Yes',
        cancelText: 'Cancel'
      })
      .subscribe(result => {
        if (result) {
          const telCompanyInfoDto : TelCompanyInfoDto = {
            id: this.id,
            name: this.telCompanyForm.value.name,
            apiKey: this.telCompanyForm.value.apiKey,
            subscriptionPackage:this.telCompanyForm.value.subscriptionPackage
          };
          switch(this.mode){
            case this.ACTION_MODE.ADD:
              this.createPermission(telCompanyInfoDto); break;
            case this.ACTION_MODE.EDIT:
              this.updatePermission(telCompanyInfoDto); break;
          }
          this.cdr.detectChanges();
        }
      });
        
    }
  
  async createPermission(dto : TelCompanyInfoDto){
    this.isLoading = true;
    this.telCompanyService.create(dto).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage('warning',"Create TelCompany failed",res.message);
            return;
          }
          console.log('create response:', res.data?.result);
          this.snackbarService.showMessage('success',"Success",`created TelCompany ${this.telCompanyForm.value.name}`);
        },
        error: (err) => {
          console.log('error creating role.',err);
          this.snackbarService.showMessage("info",'Unable to create TelCompany.', );
        },
        complete: () => {
          this.isLoading=false;
        }
      });
  }

  async updatePermission(dto : TelCompanyInfoDto){
    this.isLoading = true;
    this.telCompanyService.update(dto).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage('warning',"Update TelCompany failed",res.message);
            return;
          }
          console.log('create response:', res.data?.result);
          this.snackbarService.showMessage('success',"Success",`updated TelCompany ${this.telCompanyForm.value.name}`);
        },
        error: (err) => {
          console.log('error creating role.',err);
          this.snackbarService.showMessage("info",'Unable to update TelCompany.', );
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
