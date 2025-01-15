export class SearchCustomerModel { 

    profileName?: string = ''; 
    andProfileName? = true;

    email?: string = ''; 
    andEmail? = true;

    phone?: string = ''; 
    andPhone? = true;
    
    country?: string = '';  
    andCountry?=true;
    
    app?=[];  
    andApp?=true;
    appNames?:string;

    close?: boolean=false; 
}