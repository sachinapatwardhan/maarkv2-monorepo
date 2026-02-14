import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AlertDialogComponent } from './alert-dialog/alert-dialog.component';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root',
})
export class SharedDialogService {
  constructor(private dialog: MatDialog) {}

  openAlertDialog(type: 'success' | 'error' | 'warning' | 'info',title: string, message?: string): Observable<boolean> {
    const dialogRef = this.dialog.open(AlertDialogComponent, {
      data: { type, title, message, showCancel: false },
      width: '400px',
      panelClass: `dialog-${type}`,
    },
    );
    return dialogRef.afterClosed();
  }

  openConfirmationDialog(
    type: 'success' | 'error' | 'warning' | 'info',title: string, message?: string
  ): Observable<boolean> {
    const dialogRef = this.dialog.open(AlertDialogComponent, {
      data: { type, title, message, showCancel: true, confirmText: 'OK', cancelText: 'Cancel' },
      width: '400px',
      panelClass: `dialog-${type}`,
    });
    return dialogRef.afterClosed();
  }
}
