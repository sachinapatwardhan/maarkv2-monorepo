import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export type AlertDialogType = 'success' | 'error' | 'warning' | 'info';

export type AlertDialogData = {
  type: AlertDialogType;
  title: string;
  message?: string;
  showCancel?: boolean;
  confirmText?: string;
  cancelText?: string;
};

@Component({
  selector: 'lib-shared-alert-web-dialog',
  templateUrl: './alert-dialog.component.html',
  styleUrl: './alert-dialog.component.scss',
})
export class AlertDialogComponent {

  constructor(
    public dialogRef: MatDialogRef<AlertDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AlertDialogData
  ) {

  }

  getHeaderClass(){
    return `dialog-${this.data.type}`;
  }
  onConfirm() {
    return this.dialogRef.close(true); // Close and send back 'true' for confirmation
  }

  onCancel() {
    return this.dialogRef.close(false); // Close and send back 'false' for cancellation
  }
}
