export class AddEditDeviceDto {
    id?:number;
    deviceId?: string;
    imei?: string;
    type?: string;
    countryId?: number;
    idSim? : number;
    version?: string;
    status? : string;
    remark? :string;
    createdBy?:string|null;
    idApp?:number|null;
}



