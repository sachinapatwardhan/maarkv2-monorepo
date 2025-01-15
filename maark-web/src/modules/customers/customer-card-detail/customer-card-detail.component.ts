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
import { CustomerInfoDto } from "@bugz-mono/shared-dtos";
@Component({
  selector: 'app-customer-card-detail',
  templateUrl:'./customer-card-detail.component.html',
  styleUrls: ['./customer-card-detail.component.scss'],
})
export class CustomerCardDetailComponent  implements OnInit, OnChanges  {
  @Input() datasource?: any={};
  @Output() onDataSave = new EventEmitter<DataSource>(); 
  
  frmCustomerInfo!: FormGroup;
  vehicleTypes=[{id:1, type:'Bike'},{id:2, type:'Car'},{id:4, type:'Truck'},{id:6, type:'Other'}]

  ngOnChanges(changes: SimpleChanges) {
    // this.mode =(this.datasource?.id)? ACTION_MODE.EDIT : ACTION_MODE.ADD; 
    // if (changes['dataSource']) {
    //   console.log('Data source updated:', this.datasource);
    // }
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
    private readonly dialogService: SharedDialogService
  ) {
   
  }

  ngOnInit(): void {
    console.log('init card view');
  }
  getVehicleTypeIcon(type?:string): string{
    if(type){
      return this.commonService.getVehicleTypeIcon(type);
    }
    return '';
  }
 
  getCountryFlagByName(countryName?:string){
    return this.commonService.getCountryFlagByName(countryName);
  }
  
  async edit(id?:number){
    this.router.navigate([`pages/users/edit/${id}`]); 
  }
  async onSubmit() {
    console.log('submit called....')
  }
  async cancel() {
    await this.location.back();
  }
  
  
  
}
