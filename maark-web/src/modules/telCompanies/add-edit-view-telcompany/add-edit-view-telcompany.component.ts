import { ChangeDetectionStrategy, ChangeDetectorRef, Component,  OnInit, } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { SelectItemDto, SingleResponseDto, TelCompanyInfoDto, } from "@bugz-mono/shared-dtos";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { PermisionsApiService, TelCompanyApiService,  } from "@bugz-mono/shared-services";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { MatSelectChange } from "@angular/material/select";
import { DialogService } from "../../../services/dialog.service";
import { TEL_COMPANY_TYPE } from "maark-web/src/shared/common.enum";
import { AccountsService } from "../../../services/account.service";

@Component({
  selector: 'app-add-edit-view-telcompany',
  templateUrl:'./add-edit-view-telcompany.component.html',
  styleUrls: ['./add-edit-view-telcompany.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class AddEditViewTelCompanyComponent  extends BaseEntityComponent implements OnInit {
  telCompanyTypes?: SelectItemDto[]=[];
  flexiroamSubscriptions?:any[]=[];
  selectedFlexiroamSubscription?:any;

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
    private cdr: ChangeDetectorRef,
    accountService: AccountsService
  ) {
    super(activatedRoute,accountService);
  }



  ngOnInit(): void {
    this.telCompanyTypes= this.commonService.getTelCompanyTypes();
    this.initForms();
    if(this.id){
      this.LoadData();
    }
    this.telCompanyForm.get('apiKey')?.valueChanges.subscribe(value => {
      this.LoadFlexiroamSubscriptions();
    });
  }
  
  async LoadData(){
    if(!this.id){
      return;
    }
    this.isLoading=true;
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
        this.isLoading=false;
        this.snackbarService.showMessage("success",'TelCompany fetch completed.', );
      },
    });
  }
   
  async initForms(){
    this.telCompanyForm = this.fb.group({
      id:[''],
      name: ['', [Validators.required, Validators.minLength(3)]],
      type:['0', [Validators.required]],
      apiKey: [''],
      subscriptionPackage: [''],
      subscriptionTitle: [''],
    });
  }
  async populateInfoFromDatasource(){
    this.telCompanyForm.patchValue({
      id: this.datasource?.id,
      name: this.datasource?.name,
      type: this.datasource.type,
      apiKey: this.datasource?.apiKey,
      subscriptionPackage:this.datasource?.subscriptionPackage,
      subscriptionTitle:this.datasource?.subscriptionTitle,
    });
    if(this.datasource?.type===2 && this.datasource?.apiKey){
      this.LoadFlexiroamSubscriptions().then(res=>{
        console.log('loading then: ', res);
        this.selectedFlexiroamSubscription= this.flexiroamSubscriptions?.find(plan => plan.id === this.datasource?.subscriptionPackage);
        console.log('selected subscription:', this.selectedFlexiroamSubscription);
      });
      
      this.cdr.markForCheck(); 
      
    }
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
            type: this.telCompanyForm.value.type,
            subscriptionPackage:this.telCompanyForm.value.subscriptionPackage,
            subscriptionTitle:this.telCompanyForm.value.subscriptionTitle,
          };
          switch(this.mode){
            case this.ACTION_MODE.ADD:
              this.createTelCompany(telCompanyInfoDto); this.isLoading=false; break;
            case this.ACTION_MODE.EDIT:
              this.updateTelCompany(telCompanyInfoDto);  this.isLoading=false; break;
          }
          this.cdr.detectChanges();
        }
      });
        
  }
  async createTelCompany(dto : TelCompanyInfoDto){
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
  async updateTelCompany(dto : TelCompanyInfoDto){
    this.isLoading = true;
    this.telCompanyService.update(dto).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage('warning',"Update TelCompany failed",res.message);
            return;
          }
          console.log('updated response:', res.data?.result);
          this.isLoading=false;
          this.snackbarService.showMessage('success',"Success",`updated TelCompany ${this.telCompanyForm.value.name}`);
        },
        error: (err) => {
          this.isLoading=false;
          console.log('error creating role.',err);
          this.snackbarService.showMessage("info",'Unable to update TelCompany.', );
        },
        complete: () => {
          this.isLoading=false;
        }
      });
  }
  onTypeChange(event: MatSelectChange): void {
    console.log('Selected Value:', event.value);
    this.flexiroamSubscriptions=[];
    //flexiroam
    if(event.value===2){
      this.LoadFlexiroamSubscriptions();
    }
    // Perform any additional logic here
  }
  onSubscriptionChange(event: MatSelectChange): void {
    console.log('on subscription change: ', event);
    this.selectedFlexiroamSubscription = event.value;
    this.telCompanyForm.patchValue({
      subscriptionPackage : this.selectedFlexiroamSubscription?.id,
      subscriptionTitle:  this.selectedFlexiroamSubscription?.title,
    });
    this.cdr.markForCheck(); 

  }
  async LoadFlexiroamSubscriptions(){
    const apiKey=this.telCompanyForm.value.apiKey;
    const type = this.telCompanyForm.value.type;
    this.flexiroamSubscriptions=[];
    if(!apiKey) return;
    if(type!==2) return;
    this.telCompanyService.getFlexiroamSubscriptions(apiKey).subscribe({
      next: (res) => {
        console.log('response :', res);
        this.flexiroamSubscriptions=res.data ;
        this.selectedFlexiroamSubscription= this.flexiroamSubscriptions?.find(plan => plan.id === this.datasource?.subscriptionPackage);
      },
      error: (err) => {
        console.log(err);
        this.snackbarService.showMessage('error',"Error",err.message);
      },
      complete: () => {
        this.snackbarService.showMessage("success",'Flexiroam Subscriptions fetch completed.', );
        this.cdr.markForCheck(); 
      },
    });
  }
  async cancel() {
    this.location.back();
  }
  async onReset(){
    if(this.id)  await this.LoadData(); 
    
  }
  
  
  
}
