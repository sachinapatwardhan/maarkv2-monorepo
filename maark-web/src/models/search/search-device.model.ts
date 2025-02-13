// import { FilterCriteria } from "@bugz-mono/shared-interfaces";
// export class SearchDeviceModel{ 
//     paramDeviceid : FilterCriteria={ field:'deviceId', combine:'or', operator: 'like' , value:undefined};
//     paramIMEI?: FilterCriteria ={ field:'imei', combine:'or', operator: 'like' , value:undefined };
//     paramType?:FilterCriteria ={ field:'type', combine:'or', operator: 'like' , value:undefined };
//     close?: boolean=false; 
// }

export class SearchDeviceModel { 
    deviceId?: string = ''; 
    anddeviceId? = true;

    IMEI?: string=''; 
    andIMEI? = true; 

    deviceType?: any=''; 
    andDeviceType? = true; 

    deviceStatus?:string='';
    andDeviceStatus? = true; 
    
    telCompany?:[];
    andTelCompany?=true;
    telCompanyNames?:string;

    country?=[];  
    andCountry?=true;
    countryNames?:string;
     
    close?: boolean=false; 
}