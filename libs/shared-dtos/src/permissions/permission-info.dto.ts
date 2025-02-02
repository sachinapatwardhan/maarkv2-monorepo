import { SelectItemDto } from "../common";
export class PermissionInfoDto {
    id?: number;
    code?: string;
    description?: string;
    group?: string;
    roles?:SelectItemDto[];
    roleCount?:number;
    roleNames?:string;
}

