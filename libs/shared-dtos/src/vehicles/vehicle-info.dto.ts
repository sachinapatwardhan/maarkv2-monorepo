import { SelectItemDto } from "../common";

export class VehicleInfoDto {
    id?: number;
    user?: SelectItemDto;
    device?: SelectItemDto;
    sim?: SelectItemDto;
    telCo?: SelectItemDto;
    deviceType?: string;
    deviceCompany?: string;
    vehicleName?: string;
    vehicleType?: SelectItemDto;
    group?: SelectItemDto;
    isOnline?: boolean | null;
    activationDate?: Date | null;
    renewaldate?: Date | null;
    handshakDatetime?: Date | null;
    licence?: SelectItemDto;
}


