import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'lib-shared-alert-web-dialog',
  templateUrl: './alert-dialog.component.html',
  styleUrl: './alert-dialog.component.scss',
})
export class AlertDialogComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<AlertDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {type: 'success' | 'error' | 'warning' | 'info',title: string; message: string }
  ) {

  }

  getHeaderClass(){
    return `dialog-${this.data.type}`;
  }
  ngOnInit(): void {
    // console.log('alert dialog inti.....');
  }
  onConfirm() {
    return this.dialogRef.close(true); // Close and send back 'true' for confirmation
  }

  onCancel() {
    return this.dialogRef.close(false); // Close and send back 'false' for cancellation
  }
}
