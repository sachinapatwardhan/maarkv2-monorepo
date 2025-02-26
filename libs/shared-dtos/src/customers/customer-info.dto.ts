export class CustomerVehicleDto{
    id?:number; 
    name?:string; 
    vehicleType?:string; 
    deviceId?:string;
    deviceType?:string;
    renewaldate?:Date;
    version?:string;
    status?:string;
    remark?:string;
}

export class CustomerInfoDto {
    id?: number;
    username? : string; 
    email? : string;
    image?: string | null;
    phone? : string;
    profileName? : string;
    gender?: string;
    country?:string;
    stateProvince?:string;
    city?:string;
    roleNames?:string[];
    appId?:number;
    appName?:string;
    vehicleCount?:number;
    vehicles?: CustomerVehicleDto[];
    lastLogin?: Date | null;


    
    
}

