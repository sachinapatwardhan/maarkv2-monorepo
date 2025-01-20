import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, OnInit, Renderer2, ViewChild} from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { Router } from '@angular/router';
import { AccountsService } from '../../services/account.service';
import { CommonService } from '../../services/common.service';
@Component({
  selector: 'app-pages',
  templateUrl: './pages.component.html',
  styleUrl: './pages.component.scss'
})
export class PagesComponent implements OnInit{
  title = '';
  @ViewChild(MatSidenav) sidenav!: MatSidenav;
  
  isSidenavOpen = true; 
  isMobile= false;  
  isLoggedIn=false;
  currentTheme?='';
  userName='';
  
  constructor(
    private observer: BreakpointObserver, 
    private router: Router,
    private accountService: AccountsService,
    private commonService: CommonService,
    private renderer: Renderer2) {

    }
  ngOnInit() {
    console.log('pages component initialized'); 
    this.observer.observe(['(max-width: 780px)']).subscribe((screenSize) => {
      if(screenSize.matches){
        this.isMobile = true;
      } else {
        this.isMobile = false;
      }
    });
    this.accountService.toggleSideNavStream.subscribe((state) => {
      this.isSidenavOpen = state;
    });
    // this.accountService.init().subscribe();
  }
  
  async goToLogin() {
    if(this.isMobile){
      this.isSidenavOpen=false;
    }
    return this.router.navigate(['login']);
  }

  
}
