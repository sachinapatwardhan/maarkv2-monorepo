import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, PermissionInfoDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class PermisionsApiService {
  private apiUrl= `${environment.apiUrl}/permissions`;
  constructor(private http: HttpClient) {
  }
  getOne(id:number) :Observable<SingleResponseDto<PermissionInfoDto>>{
    try {
      return this.http.get<SingleResponseDto<PermissionInfoDto>>(`${this.apiUrl}/getOne`,{params :{id: id}});  
    } catch (error) {
      console.log(error);
      return of( {
        success:false,
        message: 'API Error',
      });
    }
  }
  getAll(queryOptions?: QueryRequestDto): Observable<MultiResponseDto<PermissionInfoDto>> {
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

    return this.http.get<MultiResponseDto<PermissionInfoDto>>(`${this.apiUrl}/getAll`, { params});  

  }
  getList(): Observable<any> {
    return this.http.get(`${this.apiUrl}/getList`,);  
  }
  create(dto:PermissionInfoDto):Observable<MultiResponseDto<PermissionInfoDto>>{
    return this.http.post<MultiResponseDto<PermissionInfoDto>>(`${this.apiUrl}/create`, dto);  
  }
  update(dto:PermissionInfoDto):Observable<MultiResponseDto<PermissionInfoDto>>{
    return this.http.post<MultiResponseDto<PermissionInfoDto>>(`${this.apiUrl}/update`, dto);  
  }
  
}