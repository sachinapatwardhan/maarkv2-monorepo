import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { SelectItemDto } from "../common";

export class RoleInfoDto {
    
    id?: number;
    name?: string;
    description?: string;
    country?: string;
    
    users?:SelectItemDto[];
    userCount?:number;
    
    permissions?:SelectItemDto[];
    permissionCount?:number;

    permissionCodes?:string[];

}

