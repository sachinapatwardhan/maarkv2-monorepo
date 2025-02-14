import { Component, Inject, inject,  OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder,  } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AssignDeviceApiService,   } from '@bugz-mono/shared-services';
import { SingleResponseDto, UploadResponseResultDto,  } from '@bugz-mono/shared-dtos';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';
import { ASSIGN_DEVICE_TYPE } from 'maark-web/src/shared/common.enum';

@Component({
  selector: 'app-assign-device-import-dialog',
  templateUrl: './assign-device-import-dialog.html',
  styleUrls: ['./assign-device-import-dialog.scss'],
})
export class AssignDeviceExcelImportDialogComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  isLoading= false; 
  entityType: ASSIGN_DEVICE_TYPE = ASSIGN_DEVICE_TYPE.NONE;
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
  ) {
    
   
  }
  ngOnInit(): void {
    console.log('dialog on int called....', this.entityType);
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
    if (this.selectedFile) {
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
            console.log('upload response:', res);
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
}
