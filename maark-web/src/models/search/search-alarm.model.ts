export class SearchAlarmModel { 
    startDate?: Date;
    endDate?: Date;

    deviceId?: string = ''; 
    anddeviceId? = false;

    alarmCode?: string=''; 
    andAlarmCode? = false; 

    gpsPositioning?: any=''; 
    andGpsPositioning? = false; 

    status?:string='';
    andStatus?:boolean;
    
    close?: boolean=false; 
}