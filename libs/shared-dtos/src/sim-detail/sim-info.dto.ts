import { SelectItemDto } from '../common';
export class SimInfoDto {
    id?:number;
    serialNum?: string;
    phoneNum?: string;
    createdDate?: Date;
    createdBy?:string;
    idTelCo?: number;
    telCo?:SelectItemDto;
    idApp?: number;
    app?: SelectItemDto;
    status?: string;
    statusColor?: string;
    spoilDate?: Date;
    startDate?: Date;
    simAccount?: string;
    device?: SelectItemDto;
    vehicle?: SelectItemDto;

}
