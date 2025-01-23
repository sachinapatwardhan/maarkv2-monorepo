import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
// Material Modules
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import {MatCardModule} from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatListModule} from '@angular/material/list';
import {MatMenuModule} from '@angular/material/menu';

// Components


import { MatDividerModule } from '@angular/material/divider';

import { CustomHeaderComponent } from './custom-header/custom-header.component';
import { SideNavComponent } from './side-nav/side-nav.component';
import { MatSelectModule } from '@angular/material/select';
import { ConfirmationDialogComponent } from './confirmation-dialog/confirmation-dialog';
import { SharedMaterialModule } from './shared-material.module';

@NgModule({
  declarations: [
    CustomHeaderComponent,
    SideNavComponent,
    ConfirmationDialogComponent
  ],
  imports: [
    CommonModule,
    SharedMaterialModule
  ],
  exports: [
    CustomHeaderComponent,
    SideNavComponent
  ]
})
export class SharedModule { }