import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, UserInfoDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class AppInfoApiService {

  private apiUrl= `${environment.apiUrl}/app`;
  
  constructor(private http: HttpClient) {
  }
 
  getAll(queryOptions?: QueryRequestDto): Observable<MultiResponseDto<any>> {
    let params = new HttpParams();
    if (queryOptions?.filtersJson) {
      params = params.append('filters', queryOptions.filtersJson);
    }
    if (queryOptions?.joinsJson) {
      params = params.append('joins', queryOptions.joinsJson);
    }
    if (queryOptions?.sortJson) {
      params = params.append('sort', queryOptions.sortJson);
    }
    if (queryOptions?.paginationJson) {
      params = params.append('pagination', queryOptions.paginationJson);
    }
    return this.http.get<MultiResponseDto<any>>(`${this.apiUrl}/getAll`, { params});  
    

  }

  getList(): Observable<any> {
    return this.http.get(`${this.apiUrl}/getList`,);  
  }
  
}