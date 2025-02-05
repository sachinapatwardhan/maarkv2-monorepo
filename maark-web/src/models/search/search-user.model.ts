export class SearchUserModel{ 
    name?: string = ''; 
    andName? = true; 

    email?: string=''; 
    andEmail? = true; 
    
    profileName?: string=''; 
    andprofileName? = true; 

    role?:[];
    andRole?=true;
    roleNames?:string;

    gender?:string='';  
    andGender?=true; 

    country?: string='';  
    andCountry?=true; 
    
    close?: boolean=false; 
}