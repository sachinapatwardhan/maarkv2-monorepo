import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, CountryInfoDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class CountryApiService {

  private apiUrl= `${environment.apiUrl}/countries`;
  
  constructor(private http: HttpClient) {
  }
 
  getOne(id:number) :Observable<SingleResponseDto<CountryInfoDto>>{
    try {
      return this.http.get<SingleResponseDto<CountryInfoDto>>(`${this.apiUrl}/getOne`,{params :{id: id}});  
    } catch (error) {
      console.log(error);
      return of( {
        success:false,
        message: 'API Error',
      });
    }
  }

  getAll(): Observable<MultiResponseDto<CountryInfoDto>> {
    return this.http.get<MultiResponseDto<CountryInfoDto>>(`${this.apiUrl}/getAll`);  

  }

}