export class SearchAlarmModel { 
    startDate?: Date |null;
    endDate?: Date |null;

    deviceId?: string = ''; 
    anddeviceId? = true;

    alarmCode?: string=''; 
    andAlarmCode? = true; 

    gpsPositioning?: any=''; 
    andGpsPositioning? = true; 

    status?:string='';
    andStatus? = true; 
    
    close?: boolean=true; 
}