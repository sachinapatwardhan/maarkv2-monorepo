import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Tblgpsdevice } from "./Tblgpsdevice";

@Entity("tblcountrymgmt", { schema: "maarkdb" })
export class Tblcountrymgmt {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("int", { name: "Code", nullable: true })
  code?: number | null;

  @Column("varchar", { name: "Country", length: 50 })
  country?: string;

  @Column("varchar", { name: "ShortName", nullable: true, length: 10 })
  shortName?: string | null;

  @Column("int", { name: "Seq", nullable: true })
  seq?: number | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 250 })
  createdBy?: string | null;

  @Column("datetime", { name: "CreatedDate", nullable: true })
  createdDate?: Date | null;

  @Column("varchar", { name: "ModifiedBy", nullable: true, length: 250 })
  modifiedBy?: string | null;

  @Column("datetime", { name: "ModifiedDate", nullable: true })
  modifiedDate?: Date | null;

  @Column("tinyint", {
    name: "IsEurope",
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isEurope?: boolean | null;

  @OneToMany(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.country)
  gpsDevices?: Tblgpsdevice[];


}
