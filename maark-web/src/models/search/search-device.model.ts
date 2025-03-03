export class SearchDeviceModel { 
    app?=[];  
    andApp?=true;
    appNames?:string;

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