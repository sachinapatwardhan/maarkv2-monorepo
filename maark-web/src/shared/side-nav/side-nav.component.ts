import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AccountsService } from '../../services/account.service';
import { CommonService } from '../../services/common.service';

@Component({
  selector: 'app-side-nav',
  templateUrl: './side-nav.component.html',
  styleUrl: './side-nav.component.css',
})
export class SideNavComponent implements OnInit  {
  
  showUserMenu=false;
  showRoleMenu=false;
  showPermissionMenu=false;

  constructor(
    private router: Router,
    private accountService: AccountsService,
    private commonService : CommonService,
  ) {

  }

  ngOnInit(): void{
    // this.accountService.permissionsStream.subscribe(res=>{
    //   if(res){
    //     this.showUserMenu = res.includes('USER.MENU');
    //     this.showRoleMenu = res.includes('ROLE.MENU');
    //   }
    // });
  }

  async goToHome() {
    return this.router.navigate(['pages/home']);
  }

  async goToDashboard() {
    return this.router.navigate(['pages/dashboard']);
  }
  async goToAppInfoList() {
    return this.router.navigate(['pages/apps/list']);
  }
  async goToUsersList() {
    return this.router.navigate(['pages/users/list']);
  }
  
  async goToDevicesList() {
    try {
      return this.router.navigate(['pages/devices/list']);  
    } catch (error) {
      console.log('route error:', error);
      return;
    }
  }
  
  async goToVehiclesList() {
    try {
      return this.router.navigate(['pages/vehicles/list']);  
    } catch (error) {
      console.log('route error:', error);
      return;
    }
  }
  async goToCustomersList() {
    try {
      return this.router.navigate(['pages/customers/list']);  
    } catch (error) {
      console.log('route error:', error);
      return;
    }
  }
  async goToDistributorsList() {
    try {
      return this.router.navigate(['pages/distributors/list']);  
    } catch (error) {
      console.log('route error:', error);
      return;
    }
  }
  async goToSimDetailsList() {
    try {
      return this.router.navigate(['pages/sim-details/list']);  
    } catch (error) {
      console.log('route error:', error);
      return;
    }
  }
  async goToAlarmsList() {
    try {
      return this.router.navigate(['pages/alarms/list']);  
    } catch (error) {
      console.log('route error:', error);
      return;
    }
  }
  
  async goToRenewList() {
    try {
      return this.router.navigate(['pages/licences/list']);  
    } catch (error) {
      console.log('route error:', error);
      return;
    }
  }
}
