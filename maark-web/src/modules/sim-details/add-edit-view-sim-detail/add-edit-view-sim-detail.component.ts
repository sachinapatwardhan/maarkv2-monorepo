import { Component, OnInit } from "@angular/core";

import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder,  FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { GPSDevicesApiService, SimDetailsApiService, TelCompanyApiService,  } from "@bugz-mono/shared-services";
import { ACTION_MODE, } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { Tblsimdetails } from "@bugz-mono/shared-database";
import { SingleResponseDto, TelCompanyInfoDto } from "@bugz-mono/shared-dtos";
import { AccountsService } from "../../../services/account.service";


@Component({
  selector: 'app-add-edit-view-sim-detail',
  templateUrl:'./add-edit-view-sim-detail.component.html',
  styleUrls: ['./add-edit-view-sim-detail.component.scss'],
})
export class AddEditViewSimDetailComponent  extends BaseEntityComponent implements OnInit {
  
  simDetailForm!: FormGroup;
  datasource?: any;
  telCompanies?:TelCompanyInfoDto[] =[];
  simStatuses?: any[]=[];
  
  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly simDetailsService : SimDetailsApiService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly telCompanyService: TelCompanyApiService,
    private readonly commonService: CommonService,
    accountService: AccountsService
  ) {
    super(activatedRoute,accountService);
  }

 override ngOnInit(): void {
    this.initForms();
    this.getAllCompanies();
    this.getAllStatuses();
    if(this.id){
      this.LoadData();
    }
  }
  async getAllCompanies(){
    this.telCompanyService.getAll().subscribe({
      next: (res) => {
        console.log('companies response:',res);
        if (!res.success) {
          return this.snackbarService.showMessage("error",res.message,);
        }
        this.telCompanies= res.data?.result ?? [];
      }, 
      error: (err) => {
        this.snackbarService.showMessage("error",'Unable to get users.',);
      }
    });
  }
  async getAllStatuses(){
    this.devicesService.getDeviceStatuses().subscribe({
      next: (res) => {
        console.log('device statuses response:',res);
        if (!res.success) {
          return this.snackbarService.showMessage("error",res.message);
        }
        this.simStatuses = res.data?.result ?? [] ;
      }, 
      error: (err) => {
        this.snackbarService.showMessage("error",'Unable to get device Types');
      }
    });
  }
   async initForms(){
    this.simDetailForm = this.fb.group({
      id: ['',],
      serialNum: ['', [Validators.required,Validators.pattern(/^\d{20}$/)]],
      phoneNum: ['', [Validators.required,Validators.pattern(/^\d{12}$/)]],
      status: [''],
    });


  }
  patchSimDetailForm(){
    this.simDetailForm.patchValue({
      id: this.datasource?.id,
      serialNum:this.datasource.serialNum,
      phoneNum: this.datasource?.phoneNum,
      status: this.datasource?.status
    });
  }
  async LoadData(){
    this.simDetailsService.getOne({id:this.id}).subscribe({
      next: (res) => {
        if (!res.success) {
          return this.snackbarService.showMessage("error",res.message, );
        }
        console.log('response from API: ',res.data?.result);
        this.datasource =res.data?.result;
        console.log('datasource: ',this.datasource);
        this.patchSimDetailForm();
      },
      error: (err) => {
        console.log(err);
        this.snackbarService.showMessage("error",'Unable to get Device.', );
      },
      complete: () => {
        this.snackbarService.showMessage("success",'Device fetch completed.',);
      },
    });
  }
  async onSubmit() {
  
  }


  
  async cancel() {
    this.location.back();
  }
  


  
}
