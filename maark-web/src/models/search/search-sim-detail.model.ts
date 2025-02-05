
export class SearchSimDetailModel { 
    serialNum?: string = ''; 
    andSerialNum? = false; 

    phoneNum?: string=''; 
    andPhoneNum? = false; 

    simStatus?:string='';
    andSimStatus?:boolean;

    telCompany?:string='';
    andTelCompany?=false;
    
    close?: boolean=false; 
}