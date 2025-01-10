export class AlarmInfoDto {
    id?:number;
    latitude?: string;
    longitude?: string;
    gpsPositioning?: string;
    speed?: string;
    direction?: string;
    status?: string;
    deviceId?: string;
    alarmCode?: string;
    createdDate?: Date | null;
    datetime?: Date | null;
    date?: string | null;
    fenceName?: string | null;
    isRead?: boolean | null;

}
