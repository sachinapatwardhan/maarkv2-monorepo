export class UserGeneralInfoDto {
    id?: number;
    username?: string; 
    email?: string;
    image?: string | null;
    phone?: string;
    profileName?: string;
    gender?: string;
    country?: string;
    roleNames?: string[];
    idApp?: number|null|undefined;
    nameApp?: string;
    logoApp?: string;
    appVersion?: string;
    platform?: string;
    lastLogin?: Date;
    vehicleCount?: number;
    defaultRoleId?:number;
    password?:string;
}

