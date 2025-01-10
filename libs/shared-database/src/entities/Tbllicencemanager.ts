import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Tblgpsdevice } from "./Tblgpsdevice";
import { Tblappinfo } from "./Tblappinfo";

@Index("DeviceIdIdx", ["deviceId"], {})
@Entity("tbllicencemanager", { schema: "maarkdb" })
export class Tbllicencemanager {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id?: number;

  @Column("int", { name: "IdUser", nullable: true })
  idUser?: number | null;

  @Column("varchar", { name: "LicenceNo", nullable: true, length: 200 })
  licenceNo?: string | null;

  @Column("varchar", { name: "DeviceId", nullable: true, length: 200 })
  deviceId?: string | null;

  @Column("int", { name: "idDevice", nullable: true })
  idDevice?: number | null;

  @ManyToOne(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.licences)
  @JoinColumn({ name: "idDevice", referencedColumnName: "id" })
  gpsDevice?: Tblgpsdevice;

  @Column("datetime", { name: "ExpiryDate", nullable: true })
  expiryDate?: Date | null;

  @Column("datetime", { name: "CreatedDate", nullable: true })
  createdDate?: Date | null;

  @Column("datetime", { name: "ModifiedDate", nullable: true })
  modifiedDate?: Date | null;

  @Column("tinyint", { name: "IsDeleted", nullable: true,  width: 1,   default: () => "'0'", })
  isDeleted?: boolean | null;

  @Column("int", { name: "idApp", nullable: true })
  idApp?: number | null;

  @ManyToOne(() => Tblappinfo, (tblappinfo) => tblappinfo.devices)
  @JoinColumn([{ name: "idApp", referencedColumnName: "id"}])
  app?: Tblappinfo;

  @Column("varchar", {   name: "LicenceRenewalType",   nullable: true,   length: 100, })
  licenceRenewalType?: string | null;

  @Column("varchar", { name: "LicenceType", nullable: true, length: 100 })
  licenceType?: string | null;

  get daysToExpire(): string {
    const today = new Date();
    if(this.expiryDate){
      const timeDiff = this.expiryDate?.getTime() - today.getTime();
      return Math.ceil(timeDiff / (1000 * 60 * 60 * 24)).toString() + "day";
    }
    return "undefined";
  }
  get licenceStatus(): string {
    const today = new Date();
    if(this.expiryDate){
      const timeDiff = this.expiryDate?.getTime() - today.getTime();
      const days= Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
      if(days <= 0) return "Expired";
      if(days >= 0 && days <=30) return "ExpiringSoon";
      if(days >= 30) return "Active";
    }
    return "undefined";
  }



}

