import { Component, Inject, inject,  OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder,  } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AssignDeviceApiService, UsersApiService,   } from '@bugz-mono/shared-services';
import { SingleResponseDto, UploadResponseResultDto,  } from '@bugz-mono/shared-dtos';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { ASSIGN_DEVICE_TYPE } from 'maark-web/src/shared/common.enum';
import { MatSelectChange } from '@angular/material/select';

@Component({
  selector: 'app-assign-device-import-dialog',
  templateUrl: './assign-device-import-dialog.html',
  styleUrls: ['./assign-device-import-dialog.scss'],
})
export class AssignDeviceExcelImportDialogComponent implements OnInit {
  ASSIGN_DEVICE_TYPE=ASSIGN_DEVICE_TYPE;
  private _snackBar = inject(MatSnackBar);
  
  isLoading= false; 
  
  title='Upload data';
  backColor?:string|null='';
  foreColor?:string|null='';

  distributors?:any[]=[];
  selectedDistributor?:any=null;

  agents?:any[]=[];
  selectedAgent?:any=null;

  retailers?:any[]=[];
  selectedRetailer?:any=null;

  selectedFile: File | null = null;
  selectedFileName: string | null = null;
  fileError: string | null = null;
  result?: UploadResponseResultDto | null = null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { entityType: ASSIGN_DEVICE_TYPE },
    private dialogRef: MatDialogRef<AssignDeviceExcelImportDialogComponent>,
    private snackbarService : SnackbarService,
    private readonly assignService: AssignDeviceApiService,
    private readonly accountService: AccountsService,
    private readonly usersService: UsersApiService,
  ) {
    
   
  }
  ngOnInit(): void {
    console.log('dialog on int called....', this.data.entityType);
    this.backColor= this.accountService.getBackColor();
    this.foreColor= this.accountService.getForeColor();
    this.setDialogTitle();
    switch(this.data.entityType){
      case ASSIGN_DEVICE_TYPE.DISTRIBUTOR:  this.setDistributorsAsEntitySource(); break;
      case ASSIGN_DEVICE_TYPE.AGENT_RETAILER:  this.setSalesAgentsAsEntitySource(); this.setAgentRetailersAsEntitySource(); break;
    }
    
  }
  setDialogTitle(){
    switch(this.data.entityType){
      case ASSIGN_DEVICE_TYPE.AGENT : this.title = 'Assign Sales agents to Devices'; break;
      case ASSIGN_DEVICE_TYPE.DISTRIBUTOR : this.title = 'Assign Distributors to Devices'; break;
      case ASSIGN_DEVICE_TYPE.AGENT_RETAILER : this.title = 'Assign Agent Retailers to Devices'; break;
    }
  }
  setDistributorsAsEntitySource(){
    this.usersService.getAllDistributors().subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        this.distributors = res.data?.result; 
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
        this.isLoading=false;
      },
      complete: () => {
      this.isLoading=false;
      }
    });
  }
  setSalesAgentsAsEntitySource(){
    this.usersService.getAllSalesAgents().subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        this.agents = res.data?.result; 
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
        this.isLoading=false;
      },
      complete: () => {
      this.isLoading=false;
      }
    });
  }
  setAgentRetailersAsEntitySource(){
    this.usersService.getAllAgentRetailers().subscribe({
      next: (res) => {
        if (!res.success) {
          this.snackbarService.showMessage('error',"Failure",res.message);
        }
        this.retailers = res.data?.result; 
      },
      error: (err) => {
        this.snackbarService.showMessage('error',"Failure",err.message);
        this.isLoading=false;
      },
      complete: () => {
      this.isLoading=false;
      }
    });
  }

  async onDistributorSelectionChange(event: MatSelectChange): Promise<void> {
      this.selectedDistributor = event.value;
  }
  async onAgentSelectionChange(event: MatSelectChange): Promise<void> {
    this.selectedAgent = event.value;
  }
  async onRetailerSelectionChange(event: MatSelectChange): Promise<void> {
    this.selectedRetailer = event.value;
  }

  showDistributors(){
    if(this.data.entityType===ASSIGN_DEVICE_TYPE.DISTRIBUTOR){
      return true;
    }
    return false;
  }
  showAgentRetailers(){
    if(this.data.entityType===ASSIGN_DEVICE_TYPE.AGENT_RETAILER){
      return true;
    }
    return false;
  }
  isValid(){
    if(!this.selectedFile) return false;
    if(this.data.entityType === ASSIGN_DEVICE_TYPE.DISTRIBUTOR){
      return (this.selectedDistributor)? true:false;
    }
    if(this.data.entityType === ASSIGN_DEVICE_TYPE.AGENT_RETAILER){
      return (this.selectedAgent && this.selectedRetailer)? true:false;
    }
    return true;
  }
  
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      const file = input.files[0];
      const validFileTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
      ];
      
      if (validFileTypes.includes(file.type)) {
        this.selectedFile = file;
        this.selectedFileName = file.name;
      } else {
        alert('Invalid file type. Please select an Excel file.');
        this.selectedFile = null;
        this.selectedFileName = null;
      }
    }
  }
  
  uploadData() {
    if (!this.isValid()) return;
    switch(this.data.entityType){
      case ASSIGN_DEVICE_TYPE.AGENT: this.uploadAssignDevicesToSalesAgent(); break;
      case ASSIGN_DEVICE_TYPE.DISTRIBUTOR: this.uploadAssignDevicesToDistributor(); break;
      case ASSIGN_DEVICE_TYPE.AGENT_RETAILER: this.uploadAssignDevicesToAgentRetailer(); break;
    }
  }

  uploadAssignDevicesToSalesAgent(){
    if (!this.selectedFile) return;

    this.isLoading = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('idApp', this.accountService.getAppId()?.toString() as string);
    this.assignService.uploadAssignDevicesToSalesAgent(formData).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage("error",res.message, );
            return;
          }
          this.result= res.data?.result;
          this.snackbarService.showMessage("success",res.message, );
          this.isLoading = false;
        },
        error: (err) => {
          this.snackbarService.showMessage("error","unable to upload data.", );
          this.isLoading = false;
        }
    });
  }
  uploadAssignDevicesToDistributor(){
    if (!this.selectedFile) return;

    this.isLoading = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('idApp', this.accountService.getAppId()?.toString() as string);
    formData.append('idDistributor', this.selectedDistributor?.id);
    this.assignService.uploadAssignDevicesToDistributor(formData).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage("error",res.message, );
            return;
          }
          this.result= res.data?.result;
          this.snackbarService.showMessage("success",res.message, );
          this.isLoading = false;
        },
        error: (err) => {
          this.snackbarService.showMessage("error","unable to upload data.", );
          this.isLoading = false;
        }
    });
  }
  uploadAssignDevicesToAgentRetailer(){
    if (!this.selectedFile) return;

    this.isLoading = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('idApp', this.accountService.getAppId()?.toString() as string);
    formData.append('agentId', this.selectedAgent?.id);
    formData.append('retailerId', this.selectedRetailer?.id);
    this.assignService.uploadAssignDevicesToAgentRetailer(formData).subscribe(
      {
        next: (res : SingleResponseDto<any>) => {
          if (!res.success) {
            this.snackbarService.showMessage("error",res.message, );
            return;
          }
          this.result= res.data?.result;
          this.snackbarService.showMessage("success",res.message, );
          this.isLoading = false;
        },
        error: (err) => {
          this.snackbarService.showMessage("error","unable to upload data.", );
          this.isLoading = false;
        }
    });
  }

}
