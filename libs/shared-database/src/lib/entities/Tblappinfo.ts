import { Column, Entity, JoinColumn, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Tblgpsdevice } from "./Tblgpsdevice";
import { Tbllicencemanager } from "./Tbllicencemanager";
import { Tbluserinformation } from "./Tbluserinformation";
import { Tblvehicle } from "./Tblvehicle";
import { Tblsimdetails } from "./Tblsimdetails";

@Entity("tblappinfo", { schema: "maarkdb" })
export class Tblappinfo {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id?: number;

  @Column("varchar", { name: "AppName", nullable: true, length: 45 })
  appName?: string | null;

  @Column("varchar", { name: "BundleId", nullable: true, length: 100 })
  bundleId?: string | null;

  @Column("varchar", { name: "IOSCertificate", nullable: true, length: 100 })
  iosCertificate?: string | null;

  @Column("varchar", { name: "IOSKey", nullable: true, length: 100 })
  iosKey?: string | null;

  @Column("varchar", { name: "AndroidId", nullable: true, length: 100 })
  androidId?: string | null;

  @Column("varchar", { name: "AndroidSenderId", nullable: true, length: 100 })
  androidSenderId?: string | null;

  @Column("datetime", { name: "CreatedDate", nullable: true })
  createdDate?: Date | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 45 })
  createdBy?: string | null;

  @Column("varchar", { name: "ImageLogo", nullable: true, length: 45 })
  imageLogo?: string | null;

  @Column("varchar", { name: "AdminUrl", nullable: true, length: 100 })
  adminUrl?: string | null;

  @Column("varchar", { name: "WebAppUrl", nullable: true, length: 100 })
  webAppUrl?: string | null;

  @Column("varchar", { name: "WebAppLoginLogo", nullable: true, length: 100 })
  webAppLoginLogo?: string | null;

  @Column("varchar", { name: "WebAppHeaderLogo", nullable: true, length: 100 })
  webAppHeaderLogo?: string | null;

  @Column("varchar", { name: "BackColor", nullable: true,})
  backColor?: string | null;
  
  @Column("varchar", { name: "ForeColor", nullable: true,})
  foreColor?: string | null;

  @Column("varchar", { name: "LicenceRenewalType",   nullable: true,   length: 100, })
  licenceRenewalType?: string | null;

  @Column("varchar", { name: "LicenceType", nullable: true, length: 100 })
  licenceType?: string | null;

  @OneToMany(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.app)
  @JoinColumn([{ name: "appName", referencedColumnName: "appName"}])
  devices?: Tblgpsdevice[];

  @OneToMany(() => Tbllicencemanager, (tbllicencemanager) => tbllicencemanager.idApp)
  licences?: Tbllicencemanager[];

  @OneToMany(() => Tbluserinformation, (tbluserinformation) => tbluserinformation.app)
  users?: Tbluserinformation[];

  @OneToMany(() => Tblvehicle, (tblvehicle) => tblvehicle.app)
  vehicles?: Tblvehicle[];

  @OneToMany(() => Tblsimdetails, (Tblsimdetails) => Tblsimdetails.app)
  sims?: Tblsimdetails[];



}
