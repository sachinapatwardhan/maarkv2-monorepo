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
  VehicleInfoDto,
  VehicleGeneralInfoDto,
  VehicleDetailInfoDto,
  VehicleRenewalDto,
} from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments';

@Injectable({
  providedIn: 'root',
})
export class VehiclesApiService {
  private apiUrl = `${environment.apiUrl}/vehicles`;
  constructor(private http: HttpClient) {}
  getOne(dto: GetByIdDto): Observable<SingleResponseDto<any>> {
    try {
      let params = new HttpParams();
      if (dto?.id) {
        params = params.append('id', dto?.id);
      }
      return this.http.get<SingleResponseDto<VehicleInfoDto>>(
        `${this.apiUrl}/getOne`,
        { params }
      );
    } catch (error) {
      console.log(error);
      return of({
        success: false,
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
    return this.http.get<MultiResponseDto<DeviceInfoDto>>(
      `${this.apiUrl}/getAll`,
      { params }
    );
  }

  downloadVehicleData(dto?: QueryRequestDto) {
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    return this.http
      .get(`${this.apiUrl}/download-vehicles`, { params, responseType: 'blob' })
      .pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );
  }
  downloadVehicleDataTemplate() {
    return this.http
      .get(`${this.apiUrl}/download-assign-sales-agent-template`, {
        responseType: 'blob',
      })
      .pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );
  }
  uploadVehicleDataTemplate(formData: FormData) {
    return this.http.post<SingleResponseDto<any>>(
      `${this.apiUrl}/upload-assigned-sales-agent`,
      formData
    );
  }

  getGeneralInfo(
    id: number
  ): Observable<SingleResponseDto<VehicleGeneralInfoDto>> {
    try {
      return this.http.get<SingleResponseDto<VehicleGeneralInfoDto>>(
        `${this.apiUrl}/getGeneralInfo`,
        { params: { id: id } }
      );
    } catch (error) {
      console.log(error);
      return of({
        success: false,
        message: 'API Error',
      });
    }
  }
  getVehicleDetails(
    id: number
  ): Observable<SingleResponseDto<VehicleDetailInfoDto>> {
    try {
      return this.http.get<SingleResponseDto<VehicleGeneralInfoDto>>(
        `${this.apiUrl}/getDetails`,
        { params: { id: id } }
      );
    } catch (error) {
      console.log(error);
      return of({
        success: false,
        message: 'API Error',
      });
    }
  }
  getVehicleTypes(): Observable<MultiResponseDto<any>> {
    return this.http.get<MultiResponseDto<string>>(
      `${this.apiUrl}/vehicle-types`
    );
  }
  createVehicleGeneralInfo(dto: VehicleGeneralInfoDto) {
    return this.http.post<SingleResponseDto<any>>(
      `${this.apiUrl}/createGeneralInfo`,
      dto
    );
  }
  updateVehicleGeneralInfo(dto: VehicleGeneralInfoDto) {
    return this.http.post<SingleResponseDto<any>>(
      `${this.apiUrl}/updategGeneralInfo`,
      dto
    );
  }
  updateVehicleDetailInfo(dto: VehicleGeneralInfoDto) {
    return this.http.post<SingleResponseDto<any>>(
      `${this.apiUrl}/updateDetails`,
      dto
    );
  }
  updateRenewalDate(dto: VehicleRenewalDto) {
    return this.http.post<SingleResponseDto<any>>(
      `${this.apiUrl}/updateRenewalDate`,
      dto
    );
  }
  deleteVehicle(vehicleId: number) {
    return this.http.get<SingleResponseDto<any>>(
      `${this.apiUrl}/delete-vehicle`,
      { params: { vehicleId: vehicleId } }
    );
  }
  getAllVehicleExpirebyUser(idUser: number) {
    let params = new HttpParams();
    if (idUser) {
      params = params.append('idUser', idUser);
    }
    return this.http.get<MultiResponseDto<any>>(
      `${this.apiUrl}/GetAllVehicleExpirebyUser`,
      { params }
    );
  }
}
