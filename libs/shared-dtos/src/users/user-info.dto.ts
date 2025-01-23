import { SelectItemDto } from "../common";

export class UserInfoDto {
    id?: number;
    username? : string; 
    email? : string;
    image?: string | null;
    phone? : string;
    profileName? : string;
    gender?: string;
    country?:string;
    roles?:SelectItemDto[] |undefined;
    roleNames?:string[];
    appId?:string;
    appName?:string;
    appLogo?:string;
    vehicleCount?:number;
}

