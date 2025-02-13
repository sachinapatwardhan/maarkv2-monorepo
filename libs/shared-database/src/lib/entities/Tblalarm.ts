import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Tblgpsdevice } from "./Tblgpsdevice";

@Index("deviceid", ["deviceId"], {})
@Entity("tblalarm", { schema: "maarkdb" })
export class Tblalarm {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id?: number;

  @Column("varchar", { name: "Latitude", length: 20 })
  latitude?: string;

  @Column("varchar", { name: "Longitude", length: 20 })
  longitude?: string;

  @Column("char", { name: "GPSPositioning", length: 1 })
  gpsPositioning?: string;

  @Column("varchar", { name: "Speed", length: 5 })
  speed?: string;

  @Column("varchar", { name: "Direction", length: 100 })
  direction?: string;

  @Column("varchar", { name: "Status", length: 100 })
  status?: string;

  @Column("varchar", { name: "DeviceId", length: 100 })
  deviceId?: string;

  @ManyToOne(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.alarms)
  @JoinColumn([{ name: "DeviceId", referencedColumnName: "deviceId" }])
  device?: Tblgpsdevice;


  @Column("char", { name: "AlarmCode", length: 2 })
  alarmCode?: string;

  @Column("datetime", { name: "CreatedDate", nullable: true })
  createdDate?: Date | null;

  @Column("datetime", { name: "Datetime", nullable: true })
  datetime?: Date | null;

  @Column("bigint", { name: "Date", nullable: true })
  date?: string | null;

  @Column("varchar", { name: "FenceName", nullable: true, length: 250 })
  fenceName?: string | null;

  @Column("tinyint", {
    name: "IsRead",
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isRead?: boolean | null;
}
