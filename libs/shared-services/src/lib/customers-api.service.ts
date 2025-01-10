/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable, of, } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, GetByIdDto,  } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class CustomersApiService {
  private apiUrl= `${environment.apiUrl}/customers`;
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
    console.log('query dto:', dto)
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    if (dto?.paginationJson) {
      params = params.append('pagination', dto?.paginationJson);
    }
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/getAll`, {params});  
  }
  
  // createVehicle(data: AddEditVehicleDto){
  //   const { id, ...device } = data;
  //   return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/create`,device);  
  // }
  // updateVehicle(data: AddEditDeviceDto){
  //   const { id, ...device } = data;
  //   let params = new HttpParams();
  //   if(id){
  //     params = params.append('id', +id);
  //   }
  //   return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/update`,device,{params},);  
  // }
  
}