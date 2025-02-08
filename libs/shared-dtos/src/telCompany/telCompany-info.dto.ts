export class TelCompanyInfoDto {
    id?: number;
    name?: string | null;
    apiKey?: string | null;
    type?: number | null;
    subscriptionPackage?: string | null;
    subscriptionTitle?: string | null;
    createdDate?: Date | null;
    createdBy?: string | null;
    modifiedDate?: Date | null;
    modifiedBy?: string | null;
}
