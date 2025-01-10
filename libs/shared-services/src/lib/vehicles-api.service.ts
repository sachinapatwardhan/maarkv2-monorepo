/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, DeviceInfoDto,  GetByIdDto, AddEditDeviceDto, VehicleInfoDto, AddEditVehicleDto, } from '@bugz-mono/shared-dtos';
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
    console.log('query dto:', dto)
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    if (dto?.paginationJson) {
      params = params.append('pagination', dto?.paginationJson);
    }
    return this.http.get<MultiResponseDto<DeviceInfoDto>>(`${this.apiUrl}/getAll`, {params});  
  }
  getVehicleTypes(): Observable<MultiResponseDto<any>> {
    return this.http.get<MultiResponseDto<string>>(`${this.apiUrl}/vehicle-types`);  
  }
  createVehicle(data: AddEditVehicleDto){
    const { id, ...device } = data;
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/create`,device);  
  }
  updateVehicle(data: AddEditDeviceDto){
    const { id, ...device } = data;
    let params = new HttpParams();
    if(id){
      params = params.append('id', +id);
    }
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/update`,device,{params},);  
  }
  
}