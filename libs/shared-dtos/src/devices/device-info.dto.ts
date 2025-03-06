import { SelectItemDto } from "../common";

export class DeviceInfoDto {
    id!: number;
    deviceId?: string;
    imei?: string;
    type?: string;
    company?: string;
    version?: string;
    simNum?: string;
    country?:string;
    stateProvince?:string;
    city?:string;
    createdDate?: Date;
    createdBy?:string;
    status? : string;
    remark? :string;
    app?: SelectItemDto;
    telCo?: SelectItemDto;
    salesAgent?: SelectItemDto;
    distributor?: SelectItemDto;
    retailer?: SelectItemDto;
    simDetails?: SelectItemDto;
    licence?: SelectItemDto;
    licenceRenewalType?: string;
    licenceType?: string | null;
    activationDate?: Date | null;
    expiryDate?: Date | null;
    vehicle?: SelectItemDto;
    vehicleType?:string;
    user?: SelectItemDto;
    isOnline?: boolean;

}
