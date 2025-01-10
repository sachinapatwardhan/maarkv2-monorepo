export class SearchLicenceModel { 
    licenceStatus?: string = 'ExpiringSoon'; 
    andLicenceStatus? = true;

    device?: string=''; 
    andDevice? = true; 

    user?: string=''; 
    andUser? = true; 

    distributor?: any=''; 
    andDistributor? = false; 

    close?: boolean=false; 
}