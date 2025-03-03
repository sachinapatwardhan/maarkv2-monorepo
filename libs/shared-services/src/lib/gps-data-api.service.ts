/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable, of,  } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, GetByIdDto,  } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class GpsDataApiService {
  private apiUrl= `${environment.apiUrl}/gps`;
  constructor(private http: HttpClient) {
  }
  
  getDeviceLocation(deviceId:string) :Observable<SingleResponseDto<any>>{
    try {
      let params = new HttpParams();
      if (deviceId) {
        params = params.append('deviceId', deviceId);
      }
      return this.http.get<SingleResponseDto<any>>(`${this.apiUrl}/getDeviceLocation`,{params});  
    } catch (error) {
      console.log(error);
      return of( {
        success:false,
        message: 'API Error',
      });
    }
  }
  getOne(dto:GetByIdDto) :Observable<SingleResponseDto<any>>{
    try {
      let params = new HttpParams();
      if (dto?.id) {
        params = params.append('id', dto?.id);
      }
      return this.http.get<SingleResponseDto<any>>(`${this.apiUrl}/getOne`,{params});  
    } catch (error) {
      console.log(error);
      return of( {
        success:false,
        message: 'API Error',
      });
    }
  }
  getAll(dto?: QueryRequestDto): Observable<MultiResponseDto<any>> {
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    if (dto?.paginationJson) {
      params = params.append('pagination', dto?.paginationJson);
    }
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/getAll`, {params});  
  }
  getLatestLocation(deviceId:string){
    let params = new HttpParams();
    if (deviceId) {
      params = params.append('deviceId', deviceId);
    }
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/latest`, {params});  
  }
  
}