import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { AlertDialogComponent } from './alert-dialog/alert-dialog.component';
import { SharedDialogService } from './shared-dialog.service';

import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
@NgModule({
    declarations:[
        AlertDialogComponent
    ],
    imports: [
        CommonModule,
        MatDialogModule, 
        MatButtonModule,
        MatCardModule,
        MatIconModule
    ],
    exports: [
        AlertDialogComponent
    ],
    providers:[
        SharedDialogService
    ]
})
export class SharedWebDialogsModule {}
