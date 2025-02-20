
export class SearchEmailTemplateModel { 
    type?: string = ''; 
    andType? = true; 

    emailFrom?: string=''; 
    andEmailFrom? = true; 

    emailSubject?:string='';
    andEmailSubject? = true; 

    close?: boolean=false; 
}