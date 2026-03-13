import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  CreateDeviceAssignmentDto,
  DeviceAssignmentAgentDto,
  DeviceAssignmentImportResultDto,
  DeviceAssignmentListItemDto,
  DeviceAssignmentListQueryDto,
  MultiResponseDto,
  SingleResponseDto,
} from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments';

@Injectable({
  providedIn: 'root',
})
export class DeviceAssignmentsApiService {
  private apiUrl = `${environment.apiUrl}/device-assignments`;

  constructor(private http: HttpClient) {}

  getDevices(
    query?: DeviceAssignmentListQueryDto
  ): Observable<MultiResponseDto<DeviceAssignmentListItemDto>> {
    let params = new HttpParams();

    if (query?.page) {
      params = params.set('page', query.page);
    }
    if (query?.pageSize) {
      params = params.set('pageSize', query.pageSize);
    }
    if (query?.search) {
      params = params.set('search', query.search);
    }
    if (query?.appId) {
      params = params.set('appId', query.appId);
    }
    if (query?.appName) {
      params = params.set('appName', query.appName);
    }
    if (query?.agentId) {
      params = params.set('agentId', query.agentId);
    }
    if (query?.sortField) {
      params = params.set('sortField', query.sortField);
    }
    if (query?.sortDirection) {
      params = params.set('sortDirection', query.sortDirection);
    }
    if (query?.assignmentStatus) {
      params = params.set('assignmentStatus', query.assignmentStatus);
    }

    return this.http.get<MultiResponseDto<DeviceAssignmentListItemDto>>(
      `${this.apiUrl}/devices`,
      { params }
    );
  }

  autocompleteAgents(
    search?: string,
    appId?: number | null
  ): Observable<MultiResponseDto<DeviceAssignmentAgentDto>> {
    let params = new HttpParams();

    if (search) {
      params = params.set('search', search);
    }
    if (appId) {
      params = params.set('appId', appId);
    }

    return this.http.get<MultiResponseDto<DeviceAssignmentAgentDto>>(
      `${this.apiUrl}/agents/autocomplete`,
      { params }
    );
  }

  assignDevice(
    dto: CreateDeviceAssignmentDto
  ): Observable<SingleResponseDto<any>> {
    return this.http.post<SingleResponseDto<any>>(this.apiUrl, dto);
  }

  unassignDevice(
    deviceId: string,
    agentId: number,
    appId?: number | null
  ): Observable<SingleResponseDto<any>> {
    let params = new HttpParams();
    if (appId) {
      params = params.set('appId', appId);
    }
    return this.http.delete<SingleResponseDto<any>>(
      `${this.apiUrl}/${encodeURIComponent(deviceId)}/agent/${agentId}`,
      { params }
    );
  }

  importAssignments(
    formData: FormData
  ): Observable<SingleResponseDto<DeviceAssignmentImportResultDto>> {
    return this.http.post<SingleResponseDto<DeviceAssignmentImportResultDto>>(
      `${this.apiUrl}/import`,
      formData
    );
  }

  downloadTemplate() {
    return this.http
      .get(`${this.apiUrl}/import/template`, { responseType: 'blob' })
      .pipe(
        catchError((error) => {
          console.error('Download failed:', error);
          return throwError(() => new Error('Failed to download Excel file'));
        })
      );
  }
}
