export class RenewVehicleDto {
  deviceId?: string;
  vehicleName?: string;
  expiryDate?: string;
  idUser?: number;
  idApp?: number;
  email?: string;
  appName?: string;
}

export class SendRenewEmailDto {
  idApp!: number;
  lstRenewalList!: RenewVehicleDto[];
}
