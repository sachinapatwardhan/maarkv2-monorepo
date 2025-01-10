/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { catchError, Observable, of, throwError, } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, GetByIdDto,  } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class AlarmsApiService {
  private apiUrl= `${environment.apiUrl}/alarms`;
  constructor(private http: HttpClient) {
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
    // console.log('query dto:', dto)
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    if (dto?.paginationJson) {
      params = params.append('pagination', dto?.paginationJson);
    }
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/getAll`, {params});  
  }
  downloadExcel(dto?: QueryRequestDto) {
      let params = new HttpParams();
      if (dto?.filtersJson) {
        params = params.append('filters', dto?.filtersJson);
      }
      return this.http.get(`${this.apiUrl}/download-excel`, { params, responseType: 'blob',}).pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );;
  }
  getAlarmCodes(): Observable<MultiResponseDto<any>> {
    return this.http.get<MultiResponseDto<string>>(`${this.apiUrl}/alarm-codes`);  
  }
  getGpsPositionings(): Observable<MultiResponseDto<any>> {
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/gps-positionings`);  
  }
  getStatuses(): Observable<MultiResponseDto<any>> {
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/statuses`);  
  }

}