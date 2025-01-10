/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, DeviceInfoDto,  GetByIdDto, LicenceInfoDto,  } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class BillingsApiService {
  private apiUrl= `${environment.apiUrl}/billings`;
  
  constructor(private http: HttpClient) {
  }
  getOne(dto:GetByIdDto) :Observable<SingleResponseDto<any>>{
    try {
      let params = new HttpParams();
      if (dto?.id) {
        params = params.append('id', dto?.id);
      }
      return this.http.get<SingleResponseDto<DeviceInfoDto>>(`${this.apiUrl}/getOne`,{params});  
    } catch (error) {
      console.log(error);
      return of( {
        success:false,
        message: 'API Error',
      });
    }
  }

  getAllLicences(dto?: QueryRequestDto): Observable<MultiResponseDto<any>> {
    console.log('query dto:', dto)
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    if (dto?.paginationJson) {
      params = params.append('pagination', dto?.paginationJson);
    }
    if (dto?.propertyJson) {
      params = params.append('propertyJson', dto?.propertyJson);
    }
    return this.http.get<MultiResponseDto<LicenceInfoDto>>(`${this.apiUrl}/get-licences`, {params});  
  }

  downloadLicencesExcel(dto?: QueryRequestDto) {
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    if (dto?.propertyJson) {
      params = params.append('propertyJson', dto?.propertyJson);
    }
    return this.http.get(`${this.apiUrl}/download-licences`, { params, responseType: 'blob',}).pipe(
      catchError((error) => {
        console.error('Download failed:', error);
        return throwError(() => new Error('Failed to download Excel file'));
      })
    );
  }

  // getAll(dto?: QueryRequestDto): Observable<MultiResponseDto<any>> {
  //   console.log('query dto:', dto)
  //   let params = new HttpParams();
  //   if (dto?.filtersJson) {
  //     params = params.append('filters', dto?.filtersJson);
  //   }
  //   if (dto?.paginationJson) {
  //     params = params.append('pagination', dto?.paginationJson);
  //   }
  //   return this.http.get<MultiResponseDto<DeviceInfoDto>>(`${this.apiUrl}/getAll`, {params});  
  // }
  
  

}