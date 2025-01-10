// import { FilterCriteria } from "@bugz-mono/shared-interfaces";
// export class SearchDeviceModel{ 
//     paramDeviceid : FilterCriteria={ field:'deviceId', combine:'or', operator: 'like' , value:undefined};
//     paramIMEI?: FilterCriteria ={ field:'imei', combine:'or', operator: 'like' , value:undefined };
//     paramType?:FilterCriteria ={ field:'type', combine:'or', operator: 'like' , value:undefined };
//     close?: boolean=false; 
// }

export class SearchDeviceModel { 
    deviceId?: string = ''; 
    anddeviceId? = false;

    IMEI?: string=''; 
    andIMEI? = false; 

    deviceType?: any=''; 
    andDeviceType? = false; 

    deviceStatus?:string='';
    andDeviceStatus?:boolean;
    
    telCompany?:[];
    andTelCompany?=false;
    telCompanyNames?:string;

    country?=[];  
    andCountry?=false;
    countryNames?:string;
     
    close?: boolean=false; 
}