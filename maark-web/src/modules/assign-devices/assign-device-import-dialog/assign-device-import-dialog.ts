import { Component, Inject, OnInit, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  AppInfoApiService,
  DeviceAssignmentsApiService,
} from '@bugz-mono/shared-services';
import {
  DeviceAssignmentImportResultDto,
  SingleResponseDto,
} from '@bugz-mono/shared-dtos';
import { SnackbarService } from '../../../services/snackbar.service';
import { AccountsService } from '../../../services/account.service';

@Component({
  selector: 'app-assign-device-import-dialog',
  templateUrl: './assign-device-import-dialog.html',
  styleUrls: ['./assign-device-import-dialog.scss'],
})
export class AssignDeviceExcelImportDialogComponent implements OnInit {
  private snackBar = inject(MatSnackBar);

  isLoading = false;
  title = 'Import Assign Device Excel';
  backColor?: string | null = '';
  foreColor?: string | null = '';
  apps?: any[] = [];
  selectedAppId?: number | null = null;
  selectedAppName?: string;

  selectedFile: File | null = null;
  selectedFileName: string | null = null;
  fileError: string | null = null;
  result?: DeviceAssignmentImportResultDto | null = null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { appId?: number | null; appName?: string },
    private readonly dialogRef: MatDialogRef<AssignDeviceExcelImportDialogComponent>,
    private readonly snackbarService: SnackbarService,
    private readonly appInfoService: AppInfoApiService,
    private readonly deviceAssignmentsApiService: DeviceAssignmentsApiService,
    public readonly accountService: AccountsService
  ) {}

  ngOnInit(): void {
    this.backColor = this.accountService.getBackColor();
    this.foreColor = this.accountService.getForeColor();
    this.selectedAppId = this.data.appId ?? this.accountService.getAppId();
    this.selectedAppName =
      this.data.appName ?? this.accountService.getAppName() ?? undefined;

    if (this.accountService.getRoleName() === 'Super Admin') {
      this.appInfoService.getList().subscribe({
        next: (res) => {
          if (!res.success) {
            return this.snackbarService.showMessage('error', 'Failure', res.message);
          }
          this.apps = res.data?.result ?? [];
        },
        error: () => {
          this.snackbarService.showMessage('error', 'Failure', 'Unable to load apps.');
        },
      });
    }
  }

  onAppChange(): void {
    const app = this.apps?.find((item) => item.id === this.selectedAppId);
    this.selectedAppName = app?.name;
  }

  isValid() {
    return !!this.selectedFile && !!this.selectedAppId;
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
        this.fileError = null;
      } else {
        this.fileError = 'Invalid file type. Please select an Excel file.';
        this.selectedFile = null;
        this.selectedFileName = null;
      }
    }
  }

  uploadData() {
    if (!this.isValid() || !this.selectedFile || !this.selectedAppId) {
      return;
    }

    this.isLoading = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('appId', this.selectedAppId.toString());
    if (this.selectedAppName) {
      formData.append('appName', this.selectedAppName);
    }

    this.deviceAssignmentsApiService.importAssignments(formData).subscribe({
      next: (res: SingleResponseDto<DeviceAssignmentImportResultDto>) => {
        if (!res.success) {
          this.snackbarService.showMessage('error', 'Failure', res.message);
          return;
        }
        this.result = res.data?.result;
        this.snackbarService.showMessage('success', 'Success', res.message);
      },
      error: () => {
        this.snackbarService.showMessage('error', 'Failure', 'Unable to upload data.');
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  closeDialog(refresh = false) {
    this.dialogRef.close({ refresh });
  }
}
