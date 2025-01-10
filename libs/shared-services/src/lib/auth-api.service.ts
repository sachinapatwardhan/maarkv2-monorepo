import { Injectable } from '@angular/core';
import { HttpClient,   } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { SingleResponseDto, LoginRequestDto, TokensDto, LoginResponseDto,  } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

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

  refreshTokens(dto: string) : Observable<TokensDto|null>{
    try {
        return this.http.post<TokensDto>(`${this.apiUrl}/refresh`,dto);  
      } catch (error) {
        console.log(error);
        return of(null);
      }
  }

  
  
}