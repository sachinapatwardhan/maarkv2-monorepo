import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AccountsService } from '../services/account.service'; 

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private router: Router, 
    private accountService: AccountsService, ) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    // Check if the token exists and is valid
    if (this.accountService.isAuthenticated()) {
      return true; // Allow access to the route
    } else {
      // If not authenticated, redirect to login page
      this.router.navigate(['/login', { queryParams: { returnUrl: state.url } }]);
      return false;
    }
  }
}
