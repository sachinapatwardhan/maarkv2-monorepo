import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class RoleInfoDto {
    
    id?: number;
    name?: string;
    description?: string;
    country?: string;
    
    users?:[{id?:number; username?:string; email?:string, profileName?:string}];
    userCount?:number;
    
    permissions?:[{id?:number; code?:string}];
    permissionCount?:number;


}

