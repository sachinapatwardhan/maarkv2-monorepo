import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Tblgpsdevice } from "./Tblgpsdevice";
import { Tblsimdetails } from "./Tblsimdetails";

@Entity("tbltelco", { schema: "maarkdb" })
export class Tbltelco {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("varchar", { name: "Name", nullable: true, length: 45 })
  name?: string | null;
  
  @Column("tinyint", { name: "Type",nullable: true,})
  type?: number | null;

  @Column("datetime", { name: "CreatedDate", nullable: true })
  createdDate?: Date | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 45 })
  createdBy?: string | null;

  @Column("datetime", { name: "ModifiedDate", nullable: true })
  modifiedDate?: Date | null;

  @Column("varchar", { name: "ModifiedBy", nullable: true, length: 45 })
  modifiedBy?: string | null;

  @Column("varchar", { name: "ApiKey", nullable: true, length: 250 })
  apiKey?: string | null;

  @Column("varchar", { name: "SubscriptionPackage", nullable: true, length: 45 })
  subscriptionPackage?: string | null;

  @Column("varchar", { name: "SubscriptionTitle", nullable: true, length: 200 })
  subscriptionTitle?: string | null;

  // @OneToMany(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.telCo)
  // tblgpsdevices?: Tblgpsdevice[];

  @OneToMany(() => Tblsimdetails, (tblsimdetails) => tblsimdetails.telCo)
  tblsimdetails?: Tblsimdetails[];

}
