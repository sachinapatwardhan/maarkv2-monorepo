import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Tblvehicle } from "./Tblvehicle";

@Entity("tblvehicletype", { schema: "maarkdb" })
export class Tblvehicletype {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("varchar", { name: "Type", nullable: true, length: 100 })
  type?: string | null;

  @Column("tinyint", { name: "IsActive", nullable: true, default: () => "'0'" })
  isActive?: number | null;

  @Column("datetime", { name: "CreatedDate", nullable: true })
  createdDate?: Date | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 45 })
  createdBy?: string | null;

  @Column("varchar", { name: "OnIcon", nullable: true, length: 100 })
  onIcon?: string | null;

  @Column("varchar", { name: "OffIcon", nullable: true, length: 100 })
  offIcon?: string | null;

  @Column("varchar", { name: "ActiveIcon", nullable: true, length: 100 })
  activeIcon?: string | null;

  @Column("varchar", { name: "PowerCuttIcon", nullable: true, length: 100 })
  powerCuttIcon?: string | null;

  @Column("varchar", { name: "LocateOnIcon", nullable: true, length: 100 })
  locateOnIcon?: string | null;

  @Column("varchar", { name: "LocateOffIcon", nullable: true, length: 100 })
  locateOffIcon?: string | null;

  @Column("varchar", { name: "LocateActiveIcon", nullable: true, length: 100 })
  locateActiveIcon?: string | null;

  @Column("varchar", {
    name: "LocatePowerCuttIcon",
    nullable: true,
    length: 100,
  })
  locatePowerCuttIcon?: string | null;

  @Column("tinyint", {
    name: "LocateIsRotate",
    nullable: true,
    width: 1,
    default: () => "'1'",
  })
  locateIsRotate?: boolean | null;

  @Column("int", { name: "idApp", nullable: true })
  idApp?: number | null;


  @OneToMany(() => Tblvehicle, (vehicle) => vehicle.vehicleType)
  vehicles?: Tblvehicle[];
  
}
