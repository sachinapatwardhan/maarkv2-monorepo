export class SearchVehicleModel { 
    app?=[];  
    andApp?=true;
    appNames?:string;
    
    startDate?: Date |null= null;
    endDate?: Date |null= null;
    
    email?: string = ''; 
    anddEmail? = true;

    VehicleNo?: string=''; 
    andVehicleNo? = true; 

    deviceType?: any=''; 
    andDeviceType? = true; 

    vehicleType?: any=''; 
    andVehicleType? = true; 

    vehicleState?: any='all'; 
    andVehicleState? = true;

    vehicleGroup?=[];  
    andVehicleGroup?=true;
    vehicleGroups?:string;

    close?: boolean=true; 
}