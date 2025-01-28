export class SearchGpsDataModel { 
    startDate?: Date |null= new Date(new Date().setDate(new Date().getDate() - 1));
    endDate?: Date |null= new Date();

    deviceId?: string = '019175657072'; 
    anddeviceId? = true;

    close?: boolean=true; 
}