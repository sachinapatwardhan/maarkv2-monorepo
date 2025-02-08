import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { BaseEntityComponent } from "../../../shared/base-components/base-entity.component";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder,  FormGroup, Validators } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { CustomersApiService, } from "@bugz-mono/shared-services";
import { ACTION_MODE, } from "../../../shared/common.enum";
import { Location } from '@angular/common'
import { CommonService } from "../../../services/common.service";
import { SnackbarService } from "../../../services/snackbar.service";
import { SharedDialogService } from "@bugz-mono/shared-web-dialogs";
import { DataSource } from "typeorm";
import { AccountsService } from "../../../services/account.service";
@Component({
  selector: 'app-alarm-detail',
  templateUrl:'./alarm-detail.component.html',
  styleUrls: ['./alarm-detail.component.scss'],
})
export class AlarmDetailComponent  extends BaseEntityComponent implements OnInit, OnChanges  {
  @Input() datasource?: any;
  @Output() onDataSave = new EventEmitter<DataSource>(); 
  
  frmCustomerInfo!: FormGroup;
  vehicleTypes=[{id:1, type:'Bike'},{id:2, type:'Car'},{id:4, type:'Truck'},{id:6, type:'Other'}]
  ngOnChanges(changes: SimpleChanges) {
    this.initForms();
    this.populateCustomerInfoFromDatasource();
    this.mode =(this.datasource?.id)? ACTION_MODE.EDIT : ACTION_MODE.ADD; 
    if (changes['dataSource']) {
      // console.log('Data source updated:', this.datasource);
    }
  }
  
  constructor(
    private activatedRoute: ActivatedRoute,
    private httpClient: HttpClient,
    private router: Router,
    private location: Location,
    private fb: FormBuilder,
    private readonly snackbarService: SnackbarService,
    private readonly customersService: CustomersApiService,
    private readonly commonService: CommonService,
    private readonly dialogService: SharedDialogService,
  accountService : AccountsService 
        ) {
          super(activatedRoute,accountService);
        }

  ngOnInit(): void {
    this.initForms();
  }
  getVehicleTypeIcon(type:string): string{
    return this.commonService.getVehicleTypeIcon(type);
  }
  async initForms(){
    this.frmCustomerInfo = this.fb.group({
      profileName: ['',[Validators.required]],
      email: ['',[Validators.required]],
      password:['',[Validators.required]],
      phone:['',[Validators.required]],
      country:['',[Validators.required]],
    });
  }

  populateCustomerInfoFromDatasource(){
    this.frmCustomerInfo.patchValue({
      profileName: this.datasource?.profileName,
      email: this.datasource?.email,
      phone: this.datasource?.user?.phone,
      country: this.datasource?.country
    });
    this.id= this.datasource?.id;
    console.log('customer detail:', this.datasource);
  }
  async addNewCustomer(){
    this.datasource= null;
    this.mode= ACTION_MODE.ADD;
    this.populateCustomerInfoFromDatasource();
  }
  
  async onSubmit() {
    console.log('submit called....')
  }
  async cancel() {
    await this.location.back();
  }
  
  
  
}
