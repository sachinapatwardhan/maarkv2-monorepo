import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import {
  QueryRequestDto,
  MultiResponseDto,
  SingleResponseDto,
  GetByIdDto,
  AddEditSimInfoDto,
  SimWarrantyReplaceDto,
} from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments';

@Injectable({
  providedIn: 'root',
})
export class SimDetailsApiService {
  private apiUrl = `${environment.apiUrl}/sim-detail`;

  constructor(private http: HttpClient) {}

  getOne(dto: GetByIdDto): Observable<SingleResponseDto<any>> {
    try {
      let params = new HttpParams();
      if (dto?.id) {
        params = params.append('id', dto?.id);
      }
      return this.http.get<SingleResponseDto<any>>(`${this.apiUrl}/getOne`, {
        params,
      });
    } catch (error) {
      console.log(error);
      return of({
        success: false,
        message: 'API Error',
      });
    }
  }

  getOneBySerial(serialNum: string): Observable<SingleResponseDto<any>> {
    try {
      let params = new HttpParams();
      if (serialNum) {
        params = params.append('serialNum', serialNum);
      }
      return this.http.get<SingleResponseDto<any>>(
        `${this.apiUrl}/getOneBySerial`,
        {
          params,
        }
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
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/getAll`, {
      params,
    });
  }

  getList(dto?: QueryRequestDto): Observable<MultiResponseDto<any>> {
    let params = new HttpParams();
    if (dto?.filtersJson) {
      params = params.append('filters', dto?.filtersJson);
    }
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/getList`, {
      params,
    });
  }

  createSimDetail(dto: AddEditSimInfoDto) {
    const { id, ...sim } = dto;
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/create`, sim);
  }

  updateSimDetail(dto: AddEditSimInfoDto) {
    return this.http.post<SingleResponseDto<any>>(`${this.apiUrl}/update`, dto);
  }

  replaceSimWarranty(dto: SimWarrantyReplaceDto) {
    return this.http.post<SingleResponseDto<any>>(
      `${this.apiUrl}/SaveSimReplaceMDetail`,
      dto
    );
  }
}
