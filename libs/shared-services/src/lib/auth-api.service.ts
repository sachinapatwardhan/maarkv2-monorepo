import { Injectable } from '@angular/core';
import { HttpClient,   } from '@angular/common/http';
import { SingleResponseDto, LoginRequestDto, TokensDto, LoginResponseDto,  } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'
import { Observable, of, throwError } from 'rxjs';
import { switchMap, map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root', 
})
export class AuthApiService {

  private apiUrl= `${environment.apiUrl}/auth`;
  
  constructor(private http: HttpClient) {
    
  }
 
  login(dto: LoginRequestDto) : Observable<SingleResponseDto<LoginResponseDto>>{
    try {
        return this.http.post<SingleResponseDto<LoginResponseDto>>(`${this.apiUrl}/login`,dto);  
      } catch (error) {
        console.log(error);
        return of( {
          success:false,
          message: 'API Error',
          error: error
        });
      }
  }
  // loginAdditional(dto: LoginRequestDto): Observable<SingleResponseDto<LoginResponseDto>> {
  //   return this.http.post<SingleResponseDto<LoginResponseDto>>(`${this.apiUrl}/login`,dto).pipe(
  //     switchMap((loginResponse) => {
  //       if(loginResponse.success){
  //         return this.http.get<{ permissions: string[] }>(`${this.rolePermissionsUrl}/${loginResponse.roleName}`).pipe(
  //           map((permissionsResponse) => {
  //             // Combine login response and permissions
  //             return {
  //               userId: loginResponse.userId,
  //               roleName: loginResponse.roleName,
  //               permissions: permissionsResponse.permissions,
  //             };
  //           }),
  //           catchError((error) => {
  //             // Handle errors in the second API call
  //             console.error('Error fetching role permissions:', error);
  //             return throwError(() => error);
  //           })
  //         );
  //       }
  //     }),
  //     catchError((error) => {
  //       // Handle errors in the login API call
  //       console.error('Error during login:', error);
  //       return throwError(() => error);
  //     })
  //   );
  // }
  refreshTokens(dto: string) : Observable<TokensDto|null>{
    try {
        return this.http.post<TokensDto>(`${this.apiUrl}/refresh`,dto);  
      } catch (error) {
        console.log(error);
        return of(null);
      }
  }

  
  
}