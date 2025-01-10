import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class CommonService {
    getAllCountries(): any[]{
        return [{ id:1, name:'India'},{ id:2, name:'China'},{ id:3, name:'Singapore'}];
    }
    concatJsonStrings(...values: (string | null | undefined)[]): string {
      return values
        .filter(value => value !== null && value !== undefined && value.trim() !== "") // Remove null, undefined, and empty strings
        .join(","); // Join with a comma and space
    }
    combineAndOr(andCombine?:boolean){
      return andCombine?'and':'or';
    }
    getVehicleTypeIcon(type:string): string{
      switch(type){
        case 'Car': return 'directions_car'; break;
        case 'Bike': return 'two_wheeler'; break;
        case 'Truck': return 'local_shipping'; break;
        default: return 'error';
      }
      return 'error';
    }
  
  
}