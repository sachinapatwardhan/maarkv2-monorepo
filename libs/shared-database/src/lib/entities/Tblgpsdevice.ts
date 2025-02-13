import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Tbltelco } from "./Tbltelco";
import { Tblsimdetails } from "./Tblsimdetails";
import { Tblcountrymgmt } from "./Tblcountrymgmt";
import { IsString, Length, } from "class-validator";
import { Tblvehicle } from "./Tblvehicle";
import { Tbllicencemanager } from "./Tbllicencemanager";
import { Tbldeviceagentretailer } from "./Tbldeviceagentretailer";
import { Tblappinfo } from "./Tblappinfo";
import { Tbluserinformation } from "./Tbluserinformation";
import { Tblalarm } from "./Tblalarm";
import { TblGpsData2 } from "./Tblgpsdata2";

@Index("DeviceId", ["deviceId"], {})
@Entity("tblgpsdevice")
export class Tblgpsdevice {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("varchar", { name: "DeviceId" })
  deviceId?: string;

  @Column("varchar", { name: "IMEI", length: 100 })
  @IsString()
  @Length(15, 15)
  imei?: string;

  
  @Column("datetime", { name: "CreatedDate", nullable: true })
  createdDate?: Date | null;

  @Column("varchar", { name: "Type", nullable: true, length: 45 })
  type?: string | null;

  @Column("varchar", { name: "Version", nullable: true, length: 200 })
  version?: string | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 100 })
  createdBy?: string | null;

  @Column("varchar", { name: "SimNum", nullable: true, length: 45 })
  simNum?: string | null;
  

  @Column("int", { name: "idSalesAgent", nullable: true })
  idSalesAgent?: number | null;

  @ManyToOne(() => Tbluserinformation,(tbluserinformation) => tbluserinformation.agentGpsDevice)
  @JoinColumn([{ name: "idSalesAgent", referencedColumnName: "id" }])
  salesAgent?: Tbluserinformation;


  @Column("tinyint", { name: "IsActive", nullable: true, default: () => "'0'" })
  isActive?: number | null;

  @Column("datetime", { name: "ExpiryDate", nullable: true })
  expiryDate?: Date | null;

  @Column("varchar", { name: "AppName", nullable: true,  })
  appName?: string | null;

  @Column("int", { name: "idApp", nullable: true })
  idApp?: number | null;

  @ManyToOne(() => Tblappinfo, (tblappinfo) => tblappinfo.devices)
  @JoinColumn([{ name: "idApp", referencedColumnName: "id"}])
  app?: Tblappinfo;

  @Column("datetime", { name: "ActivationDate", nullable: true })
  activationDate?: Date | null;

  @Column("varchar", { name: "Company", nullable: true, length: 100, default: () => "'Maark'", })
  company?: string | null;

  @Column("varchar", { name: "Status", nullable: true, length: 45 })
  status?: string | null;

  @Column("varchar", { name: "Remark", nullable: true, length: 200 })
  remark?: string | null;
  
  @ManyToOne(() => Tbltelco, (tbltelco) => tbltelco.tblgpsdevices)
  @JoinColumn([{ name: "telCoId", referencedColumnName: "id"}])
  telCo?: Tbltelco;

  @ManyToOne(() => Tblcountrymgmt, (tblcountrymgmt) => tblcountrymgmt.gpsDevices)
  @JoinColumn([{ name: "countryId", referencedColumnName: "id"}])
  country?: Tblcountrymgmt;

  @OneToOne(() => Tblsimdetails, (tblsimdetails) => tblsimdetails.tblgpsdevice)
  @JoinColumn([{ name: "idSim", referencedColumnName: "id"}])
  simDetail?: Tblsimdetails;

  @OneToOne(() => Tblvehicle, (tblvehicle) => tblvehicle.device)
  vehicle?: Tblvehicle;

  @OneToMany(() => Tbllicencemanager, (licenceManager) => licenceManager.gpsDevice)
  @JoinColumn([{ name: "deviceId", referencedColumnName: "deviceId"}])
  licences?: Tbllicencemanager[];

  @OneToOne(() => Tbldeviceagentretailer, (tbldeviceagentretailer) => tbldeviceagentretailer.device)
  agentRetailerDistributor?: Tbldeviceagentretailer;

  @OneToMany(() => Tblalarm, (tblalarm) => tblalarm.device)
  alarms?: Tblalarm[];

  // @OneToMany(() => TblGpsData2, (tblGpsData2) => tblGpsData2.device)
  // gpsData?: TblGpsData2[];
  

  
}







