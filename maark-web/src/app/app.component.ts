import { Component, Inject, OnInit, Renderer2, } from '@angular/core';
import { AccountsService } from '../services/account.service';
import { DOCUMENT } from '@angular/common';
import { ThemeService } from '../services/theme.service';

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
  

 constructor(
      private accountService: AccountsService,
      private themeService: ThemeService,
      @Inject(DOCUMENT) private document: Document,
      private renderer: Renderer2) {}

  ngOnInit() {
    this.themeService.loadSavedTheme();
    // this.setCssVariables();
  }

  setCssVariables(): void {
    const bgColor: string = this.accountService.getBackColor();
    const textColor: string = this.accountService.getForeColor();
    document.documentElement.style.setProperty('--mat-primary-color', bgColor);
    document.documentElement.style.setProperty('--mdc-slider-handle-color', bgColor);
    document.documentElement.style.setProperty('--mat-icon-color', bgColor);
    document.documentElement.style.setProperty('--mat-icon-bg-color', textColor);
    document.documentElement.style.setProperty('--mdc-fab-small-container-color',bgColor);
    document.documentElement.style.setProperty('--mat-fab-small-foreground-color', textColor);
    document.documentElement.style.setProperty('--mat-expansion-container-text-color', bgColor);
    document.documentElement.style.setProperty('--mat-switch-label-text-color', bgColor);
    document.documentElement.style.setProperty('--mat-divider-color', bgColor);
    document.documentElement.style.setProperty('--mdc-tab-indicator-active-indicator-color', bgColor);
    
    console.log('app component initialized.',bgColor);
    // this.renderer.setStyle(this.document.documentElement, '--mat-expansion-container-background-color', bgColor);
    // this.renderer.setStyle(this.document.documentElement, '--app-background-color', bgColor);
    // this.renderer.setStyle(this.document.documentElement, '--app-text-color', textColor);
    // this.renderer.setStyle(this.document.documentElement, '--spinner-color', bgColor);
    // this.renderer.setStyle(this.document.documentElement, '--mdc-circular-progress-active-indicator-color', bgColor);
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
