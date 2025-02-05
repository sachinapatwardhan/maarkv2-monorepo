import { Component, inject,  OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CountryApiService, GPSDevicesApiService,  } from '@bugz-mono/shared-services';
import { CountryInfoDto, SingleResponseDto, UploadDeviceResultDto,  } from '@bugz-mono/shared-dtos';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackbarService } from '../../../services/snackbar.service';

@Component({
  selector: 'app-assign-device-import-dialog',
  templateUrl: './assign-device-import-dialog.html',
  styleUrls: ['./assign-device-import-dialog.scss'],
})
export class AssignDeviceExcelImportDialogComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  frmFileUpload: FormGroup;
  isLoading= false; 
  types?:any[]=[];
  countries?:CountryInfoDto[]=[];
  selectedFile: File | null = null;
  selectedFileName: string | null = null;
  fileError: string | null = null;
  result?: UploadDeviceResultDto| null = null;

  constructor(
    private dialogRef: MatDialogRef<AssignDeviceExcelImportDialogComponent>,
    private fb: FormBuilder,
    private http: HttpClient,
    private snackbarService : SnackbarService,
    private readonly devicesService: GPSDevicesApiService,
    private readonly countryService: CountryApiService,
  ) {
    this.frmFileUpload = this.fb.group({
      deviceType: ['', Validators.required],
      countryId: ['', Validators.required],
    });
    this.loadTypes();
    this.loadCountries();
  }
  ngOnInit(): void {
    console.log('dialog on int called....');
  }
  async loadTypes(){
    this.devicesService.getDeviceTypes().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.types = res.data?.result?? [];
      },
      error: (err) => {
        return this._snackBar.open('Unable to get types.', "API Error");
      }
    });
  }
  async loadCountries(){
    this.countryService.getAll().subscribe({
      next: (res) => {
        // console.log('countries response:',res);
        if (!res.success) {
          return this._snackBar.open(res.message, "Error");
        }
        return this.countries = res.data?.result as CountryInfoDto[];
      }, 
      error: (err) => {
        return this._snackBar.open('Unable to get countries.', "API Error");
      }
    });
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
    if (this.selectedFile && this.frmFileUpload.valid) {
      this.isLoading = true;
      const formData = new FormData();
      formData.append('file', this.selectedFile);
      formData.append('deviceType', this.frmFileUpload.value.deviceType);
      formData.append('countryId', this.frmFileUpload.value.countryId);

      this.devicesService.uploadExcel(formData).subscribe(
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
