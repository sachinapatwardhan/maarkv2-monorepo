// import { FilterCriteria } from "@bugz-mono/shared-interfaces";
// export class SearchDeviceModel{ 
//     paramDeviceid : FilterCriteria={ field:'deviceId', combine:'or', operator: 'like' , value:undefined};
//     paramIMEI?: FilterCriteria ={ field:'imei', combine:'or', operator: 'like' , value:undefined };
//     paramType?:FilterCriteria ={ field:'type', combine:'or', operator: 'like' , value:undefined };
//     close?: boolean=false; 
// }

export class SearchVehicleModel { 
    email?: string = ''; 
    anddEmail? = true;

    VehicleNo?: string=''; 
    andVehicleNo? = true; 

    deviceType?: any=''; 
    andDeviceType? = true; 

    vehicleType?: any=''; 
    andvehicleType? = true; 
    
    close?: boolean=true; 
}