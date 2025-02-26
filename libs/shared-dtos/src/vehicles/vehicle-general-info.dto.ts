export class VehicleGeneralInfoDto {
    id?: number;
    userId?:number;
    email?: string;
    idApp?: number|null|undefined;
    vehicleName?: string;
    vehicelTypeId?: number|null|undefined;
    deviceId?:string;
    imei?: string;
    hasDeviceId?:boolean=false;
    hasIMEI?:boolean=false;
    
}

