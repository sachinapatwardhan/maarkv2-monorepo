import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AccountsService } from '../services/account.service';
import { TokensDto } from '@bugz-mono/shared-dtos';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private accountsService: AccountsService, private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.accountsService.getAccessToken();
    let authReq = req;
    if (token) {
      authReq = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      });
    }

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 ) {
          this.router.navigate(['/login']);
          // return this.accountsService.refreshTokens().pipe(
          //   switchMap((tokens: TokensDto) => {
          //     const newToken = tokens.accessToken;
          //     this.accountsService.accessToken=tokens.accessToken;
          //     this.accountsService.refreshToken=tokens.refreshToken;
          //     const retryReq = req.clone({
          //       setHeaders: { Authorization: `Bearer ${newToken}` },
          //     });
          //     return next.handle(retryReq);
          //   })
          // );
        }
        return throwError(() => error);
      })
    );
  }
}
