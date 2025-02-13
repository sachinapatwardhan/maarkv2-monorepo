import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import {  SingleResponseDto,  AssignDeviceDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class AssignDeviceApiService {
  private apiUrl= `${environment.apiUrl}/assign`;
  
  constructor(private http: HttpClient) {
  }
  
  AssignDevicesToSalesAgent(dto: AssignDeviceDto): Observable<SingleResponseDto<any>>{
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/assign-sales-agent`, dto);  
    
  }
  AssignDevicesToDistributor(dto: AssignDeviceDto): Observable<SingleResponseDto<any>>{
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/assign-distributor`, dto);  
  }
  AssignDevicesToAgentRetailer(dto: AssignDeviceDto): Observable<SingleResponseDto<any>>{
    console.log('agent retailer dto:', dto);
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/assign-agent-retailer`, dto);  
  }

  
}