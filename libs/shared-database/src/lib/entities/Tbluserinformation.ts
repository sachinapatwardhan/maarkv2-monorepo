import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";

import { Tblrole } from "./Tblrole";
import { Tblvehicle } from "./Tblvehicle";
import { Tbldeviceagentretailer } from "./Tbldeviceagentretailer";
import { Tblappinfo } from "./Tblappinfo";
import { Tbluserinrole } from "./Tbluserinrole";
import { Tblgpsdevice } from "./Tblgpsdevice";
import { Expose } from "class-transformer";


@Entity("tbluserinformation", { schema: "maarkdb" })
export class Tbluserinformation {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("varchar", { name: "email", nullable: true, length: 250 })
  email?: string | null;

  @Column("varchar", { name: "username", length: 250 })
  username?: string;

  @Column("varchar", { name: "password", nullable: true, length: 500 })
  password?: string | null;

  @Column("varchar", { name: "newpassword", nullable: true, length: 500 })
  newPassword?: string | null;

  @Column("varchar", { name: "phone", nullable: true, length: 20 })
  phone?: string | null;

  @Column("varchar", { name: "country", nullable: true, length: 100 })
  country?: string | null;

  @Column("varchar", { name: "StateProvince", nullable: true, length: 100 })
  stateProvince?: string | null;

  @Column("varchar", { name: "City", nullable: true, length: 100 })
  city?: string | null;

  @Column("varchar", { name: "gender", nullable: true, length: 10 })
  gender?: string | null;

  @Column("varchar", { name: "image", nullable: true, length: 100 })
  image?: string | null;

  @Column("varchar", { name: "createdby", nullable: true, length: 250 })
  createdby?: string | null;

  @Column("datetime", { name: "createddate", nullable: true })
  createdDate?: Date | null;

  @Column("varchar", { name: "modifiedby", nullable: true, length: 250 })
  modifiedby?: string | null;

  @Column("datetime", { name: "modifieddate", nullable: true })
  modifiedDate?: Date | null;

  @Column("varchar", { name: "OTP", nullable: true, length: 45 })
  otp!: string | null;

  @Column("tinyint", {
    name: "IsMobileVerify",
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isMobileVerify!: boolean | null;

  @Column("varchar", { name: "Type", nullable: true, length: 45 })
  type!: string | null;

  @Column("int", { name: "idApp", nullable: true })
  idApp!: number | null;


  @Column("tinyint", {
    name: "Notification",
    nullable: true,
    width: 1,
    default: () => "'1'",
  })
  notification!: boolean | null;

  @Column("datetime", { name: "LastLogin", nullable: true })
  lastLogin!: Date | null;

  @Column("varchar", { name: "AppVersion", nullable: true, length: 45 })
  appVersion!: string | null;

  @Column("varchar", { name: "Platform", nullable: true, length: 50 })
  platform!: string | null;

  @Column("varchar", { name: "SpeedValue", nullable: true, length: 45 })
  speedValue!: string | null;

  @Column("int", { name: "IdleMinute", nullable: true, default: () => "'3'" })
  idleMinute!: number | null;

  @Column("decimal", {
    name: "Amount",
    nullable: true,
    precision: 8,
    scale: 2,
    default: () => "'0.00'",
  })
  amount!: string | null;

  @Column("tinyint", {
    name: "IsIgnition",
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isIgnition!: boolean | null;

  @Column("tinyint", {
    name: "IsEmail",
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isEmail!: boolean | null;

  @Column("varchar", { name: "profileName", nullable: true, length: 250 })
  profileName!: string | null;
  
  @Column("varchar", { name: "refreshToken", nullable: true,})
  refreshToken!: string | null;


  @OneToMany(() => Tbluserinrole, (userRole) => userRole.user)
  userRoles?: Tbluserinrole[];

  @Expose()
  get roleNames(): (string|undefined)[] {
    return this.userRoles?.map((userroles) =>userroles.role?.roleName ) || [];
  }

  @Expose()
  get vehicleCount():number{
    return this.vehicles?.length ?? 0;
  }
  
  @ManyToOne(() => Tblappinfo, (tblappinfo) => tblappinfo.users)
  @JoinColumn([{ name: "idApp", referencedColumnName: "id"}])
  app?: Tblappinfo;

  @OneToMany(() => Tblvehicle, (tblvehicle) => tblvehicle.user)
  vehicles?: Tblvehicle[];

  @OneToMany(() => Tbldeviceagentretailer, (tbldeviceagentretailer) => tbldeviceagentretailer.distributor)
  distributorDevices?: Tbldeviceagentretailer[];

  @OneToMany(() => Tbldeviceagentretailer, (tbldeviceagentretailer) => tbldeviceagentretailer.agent)
  agentDevices?: Tbldeviceagentretailer[];

  @OneToMany(() => Tbldeviceagentretailer, (tbldeviceagentretailer) => tbldeviceagentretailer.retailer)
  retailerDevices?: Tbldeviceagentretailer[];

  @OneToMany(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.salesAgent)
  agentGpsDevice?: Tblgpsdevice[];

  
}
