import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { UsersApiService } from './users-api.service';
import { RolesApiService } from './roles-api.service';

@NgModule({
  imports: [HttpClientModule],
  providers: [
    UsersApiService,
    RolesApiService
  ],
  
})
export class SharedServicesModule {}