export class SearchAssignDeviceModel { 

    assignStatus?: string = 'unassigned'; 
    andAssignStatus? = true;

    appName?: any=''; 
    andAppName? = true; 

    deviceType?: any=''; 
    andDeviceType? = true; 

    telCompany?:[];
    andTelCompany?=true;
    telCompanyNames?:string;

    deviceId?: string = ''; 
    anddeviceId? = true;

    IMEI?: string=''; 
    andIMEI? = true; 
 
    close?: boolean=false; 
}