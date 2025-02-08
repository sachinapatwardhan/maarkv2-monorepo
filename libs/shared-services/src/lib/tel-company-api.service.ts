import { Injectable } from '@angular/core';
import { HttpClient, HttpParams  } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { QueryRequestDto, MultiResponseDto, SingleResponseDto, TelCompanyInfoDto, } from '@bugz-mono/shared-dtos';
import { environment } from '@bugz-mono/shared-environments'

@Injectable({
  providedIn: 'root', 
})
export class TelCompanyApiService {
  private apiUrl= `${environment.apiUrl}/telco`;
 
  constructor(private http: HttpClient) {
  }
  getOne(id:number) :Observable<SingleResponseDto<TelCompanyInfoDto>>{
    try {
      return this.http.get<SingleResponseDto<TelCompanyInfoDto>>(`${this.apiUrl}/getOne`,{params :{id: id}});  
    } catch (error) {
      console.log(error);
      return of( {
        success:false,
        message: 'API Error',
      });
    }
  }
  getAll(queryOptions?: QueryRequestDto): Observable<MultiResponseDto<TelCompanyInfoDto>> {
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

    return this.http.get<MultiResponseDto<TelCompanyInfoDto>>(`${this.apiUrl}/getAll`, { params});  

  }
  getList(): Observable<any> {
    return this.http.get(`${this.apiUrl}/getList`,);  
  }
  create(dto:TelCompanyInfoDto):Observable<MultiResponseDto<TelCompanyInfoDto>>{
    return this.http.post<MultiResponseDto<TelCompanyInfoDto>>(`${this.apiUrl}/create`, dto);  
  }
  update(dto:TelCompanyInfoDto):Observable<MultiResponseDto<TelCompanyInfoDto>>{
    return this.http.post<MultiResponseDto<TelCompanyInfoDto>>(`${this.apiUrl}/update`, dto);  
  }
  getFlexiroamSubscriptions(apikey:string): Observable<any>{
    let params = new HttpParams().append('apikey',apikey );
    return this.http.get(`${this.apiUrl}/flexiroam-subscriptions`, { params});  
  }

}