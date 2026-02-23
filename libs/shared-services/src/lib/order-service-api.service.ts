/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import {
  QueryRequestDto,
  MultiResponseDto,
  SingleResponseDto,
  DeviceInfoDto,
  GetByIdDto,
  AddEditDeviceDto,
} from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments';

@Injectable({
  providedIn: 'root',
})
export class OrderServiceApiService {
  private apiUrl = `${environment.apiUrl}/orders`;
  constructor(private http: HttpClient) {}

  // getOne(dto: GetByIdDto): Observable<SingleResponseDto<any>> {
  //   try {
  //     let params = new HttpParams();
  //     if (dto?.id) {
  //       params = params.append('id', dto?.id);
  //     }
  //     return this.http.get<SingleResponseDto<DeviceInfoDto>>(
  //       `${this.apiUrl}/getOne`,
  //       { params }
  //     );
  //   } catch (error) {
  //     return of({
  //       success: false,
  //       message: 'API Error',
  //     });
  //   }
  // }
  getAll(dto?: QueryRequestDto): Observable<MultiResponseDto<any>> {
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    if (dto?.paginationJson) {
      params = params.append('pagination', dto?.paginationJson);
    }
    if (dto?.sortJson) {
      params = params.append('sort', dto?.sortJson);
    }
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/getAll`, {
      params,
    });
  }

  getOrderServiceStatuses(): Observable<MultiResponseDto<any>> {
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/statuses`);
  }

  downloadExcel(dto?: QueryRequestDto) {
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    return this.http
      .get(`${this.apiUrl}/download-excel`, { params, responseType: 'blob' })
      .pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );
  }

  // createDevice(dto: AddEditDeviceDto) {
  //   // const { id, ...device } = data;
  //   return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/create`, dto);
  // }
  // updateDevice(dto: AddEditDeviceDto) {
  //   // const { id, ...device } = data;
  //   // let params = new HttpParams();
  //   // if(id){
  //   //   params = params.append('id', +id);
  //   // }
  //   return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/update`, dto);
  // }

  // uploadExcel(formData: FormData) {
  //   return this.http.post<SingleResponseDto<any>>(
  //     `${this.apiUrl}/upload-excel`,
  //     formData
  //   );
  // }
}
