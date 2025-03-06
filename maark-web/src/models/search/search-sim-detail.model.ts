
export class SearchSimDetailModel { 
    app?=[];  
    andApp?=true;
    appNames?:string;
    
    serialNum?: string = ''; 
    andSerialNum? = true; 

    phoneNum?: string=''; 
    andPhoneNum? = true; 

    simStatus?:string='';
    andSimStatus?=true;

    telCompany?=[];  
    andTelCompany?=true;
    telCompanyNames?:string;
    
    close?: boolean=false; 
}