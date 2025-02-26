/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, DeviceInfoDto,  GetByIdDto, VehicleInfoDto,VehicleGeneralInfoDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class VehiclesApiService {
  private apiUrl= `${environment.apiUrl}/vehicles`;
  constructor(private http: HttpClient) {
  }
  getOne(dto:GetByIdDto) :Observable<SingleResponseDto<any>>{
    try {
      let params = new HttpParams();
      if (dto?.id) {
        params = params.append('id', dto?.id);
      }
      return this.http.get<SingleResponseDto<VehicleInfoDto>>(`${this.apiUrl}/getOne`,{params});  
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
    return this.http.get<MultiResponseDto<DeviceInfoDto>>(`${this.apiUrl}/getAll`, {params});  
  }
  downloadVehicles(dto?: QueryRequestDto) {
    let params = new HttpParams();
        if (dto?.filtersJson) {
          params = params.append('filters', dto?.filtersJson);
        }
        return this.http.get(`${this.apiUrl}/download-vehicles`, { params, responseType: 'blob',}).pipe(
          catchError((error) => {
            console.error('Download failed:', error);
            return throwError(() => new Error('Failed to download Excel file'));
          })
        );
}
  getGeneralInfo(id:number) :Observable<SingleResponseDto<any>>{
      try {
        return this.http.get<SingleResponseDto<any>>(`${this.apiUrl}/getGeneralInfo`,{params :{id: id}});  
      } catch (error) {
        console.log(error);
        return of( {
          success:false,
          message: 'API Error',
        });
      }
  }
  getVehicleTypes(): Observable<MultiResponseDto<any>> {
    return this.http.get<MultiResponseDto<string>>(`${this.apiUrl}/vehicle-types`);  
  }
  createVehicleGeneralInfo(vehicle: VehicleGeneralInfoDto){
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/create-general-info`,vehicle);  
  }
  updateVehicleGeneralInfo(vehicle: VehicleGeneralInfoDto){
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/update-general-info`,vehicle);  
  }
  updateVehicleDetailInfo(vehicle: VehicleGeneralInfoDto){
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/update-detail-info`,vehicle);  
  }
  

  
  
}