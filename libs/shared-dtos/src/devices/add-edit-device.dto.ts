export class AddEditDeviceDto {
    id?:number;
    deviceId?: string;
    imei?: string;
    type?: string;
    company?: string;
    country?: string;
    stateProvince?: string;
    city?:string;
    serialNum? : string;
    idSim?:number;
    version?: string;
    status? : string;
    remark? :string;
    createdBy?:string|null;
    idApp?:number|null;
}



