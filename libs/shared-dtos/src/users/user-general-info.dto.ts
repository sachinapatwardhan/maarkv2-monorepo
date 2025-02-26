import { SelectItemDto } from "../common";

export class UserGeneralInfoDto {
    id?: number;
    username?: string; 
    email?: string;
    phone?: string;
    profileName?: string;
    gender?: string;
    country?: string;
    stateProvince?: string;
    city?: string;
    roles?:SelectItemDto[];
    roleNames?: string[];
    idApp?: number|null|undefined;
    nameApp?: string;
    logoApp?: string;
    appVersion?: string;
    platform?: string;
    lastLogin?: Date;
    vehicleCount?: number;
    password?:string;
}

