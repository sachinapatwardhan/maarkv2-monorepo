import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import {  SingleResponseDto,  AssignDeviceDto, QueryRequestDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class AssignDeviceApiService {

  private apiUrl= `${environment.apiUrl}/assign`;
  constructor(private http: HttpClient) {
  }

  //#region SALES AGENTS  
    AssignDevicesToSalesAgent(dto: AssignDeviceDto): Observable<SingleResponseDto<any>>{
      return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/assign-sales-agent`, dto);  
    }
    downloadAssignedDevicesToSalesAgent(dto?: QueryRequestDto) {
        let params = new HttpParams();
        if (dto?.filtersJson) {
          params = params.append('filters', dto?.filtersJson);
        }
        return this.http.get(`${this.apiUrl}/download-assigned-sales-agent`, { params, responseType: 'blob',}).pipe(
          catchError((error) => {
            console.error('Download failed:', error);
            return throwError(() => new Error('Failed to download Excel file'));
          })
        );;
    }
    downloadAssignDevicesToSalesAgentTemplate() {
        return this.http.get(`${this.apiUrl}/download-assign-sales-agent-template`, { responseType: 'blob',}).pipe(
          catchError((error) => {
            console.error('Download failed:', error);
            return throwError(() => new Error('Failed to download Excel file'));
          })
        );
    }
    uploadAssignDevicesToSalesAgent(formData: FormData){
      return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/upload-assigned-sales-agent`, formData)
    }
  //#endregion

  //#region DISTRIBUTORS
    AssignDevicesToDistributor(dto: AssignDeviceDto): Observable<SingleResponseDto<any>>{
      return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/assign-distributor`, dto);  
    }
    downloadAssignedDevicesToDistributor(dto?: QueryRequestDto) {
      let params = new HttpParams();
      if (dto?.filtersJson) {
        params = params.append('filters', dto?.filtersJson);
      }
      return this.http.get(`${this.apiUrl}/download-assigned-distributor`, { params, responseType: 'blob',}).pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );;
    }
    downloadAssignDevicesToDistributorTemplate() {
      return this.http.get(`${this.apiUrl}/download-assign-distributor-template`, { responseType: 'blob',}).pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );
    }
    uploadAssignDevicesToDistributor(formData: FormData){
      return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/upload-assigned-distributor`, formData)
    }
  //#endregion

  //#region AGENT RETAILERS
    AssignDevicesToAgentRetailer(dto: AssignDeviceDto): Observable<SingleResponseDto<any>>{
      console.log('agent retailer dto:', dto);
      return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/assign-agent-retailer`, dto);  
    }
    downloadAssignedDevicesToAgentRetailer(dto?: QueryRequestDto) {
      let params = new HttpParams();
      if (dto?.filtersJson) {
        params = params.append('filters', dto?.filtersJson);
      }
      return this.http.get(`${this.apiUrl}/download-assigned-agent-retailer`, { params, responseType: 'blob',}).pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );
    }
    downloadAssignDevicesToAgentRetailerTemplate() {
      return this.http.get(`${this.apiUrl}/download-assign-agent-retailer-template`, { responseType: 'blob',}).pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );
    }
    uploadAssignDevicesToAgentRetailer(formData: FormData){
      return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/upload-assigned-agent-retailer`, formData)
    }
  //#endregion
  
}