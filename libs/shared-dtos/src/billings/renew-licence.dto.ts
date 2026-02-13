export class RenewLicenceProductDto {
  id?: number;
  name!: string;
  deviceId!: string;
  productId?: number;
  renewaldate?: string; // ISO string
  licenceRenewalType?: string;
  licenceType?: string;
  licenceId?: number;
  licenceNo?: string;
  gpsDate?: string | null;
  checked: boolean | undefined;
  renewPrice!: number;
  lastGpsDate?: string;
  expiring?: string;
  expireDays?: number;
  expireDate?: string;
  uom?: string;
  nextExpireDate?: string;
}

export interface RenewLicenceRequestDto {
  idUser: number;
  idApp: number;
  lstProduct: RenewLicenceProductDto[];
  remark: string;
  orderTotal: number;
}
