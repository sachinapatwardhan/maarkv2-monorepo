import { Component, OnInit, } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  // title = '';
  // @ViewChild(MatSidenav) sidenav!: MatSidenav;

  // isSidenavOpen = false; 
  // isMobile= false;  
  // isLoggedIn=false;
  // currentTheme?='';
  // userName='';
  

  // constructor(
  //   private observer: BreakpointObserver, 
  //   private router: Router,
  //   private accountService: AccountsService,
  //   private commonService: CommonService,
  //   private renderer: Renderer2) {}

  ngOnInit() {
    console.log('app component initialized.')
  }
  
  // ngOnDestroy() {
  //   this.accountService.toggleSideNavStream.unsubscribe();
  // }
  
  // async goToHome() {
  //   return this.router.navigate(['home']);
  // }
  // async goToLogin() {
  //   return this.router.navigate(['login']);
  // }
  // async goToDashboard() {
  //   return this.router.navigate(['dashboard']);
  // }

  // onThemeChange(theme: string): void {
  //   this.accountService.setTheme(theme);
  //   this.currentTheme = theme;
  // }

}
