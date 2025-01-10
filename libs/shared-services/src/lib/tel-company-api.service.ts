import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, TelCompanyInfoDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class TelCompanyApiService {

  private apiUrl= `${environment.apiUrl}/telcompany`;
  
  constructor(private http: HttpClient) {
  }
 
  getOne(id:number) :Observable<SingleResponseDto<TelCompanyInfoDto>>{
    try {
      return this.http.get<SingleResponseDto<TelCompanyInfoDto>>(`${this.apiUrl}/getOne`,{params :{id: id}});  
    } catch (error) {
      console.log(error);
      return of( {
        success:false,
        message: 'API Error',
      });
    }
  }

  getAll(): Observable<MultiResponseDto<TelCompanyInfoDto>> {
    return this.http.get<MultiResponseDto<TelCompanyInfoDto>>(`${this.apiUrl}/getAll`);  

  }

}