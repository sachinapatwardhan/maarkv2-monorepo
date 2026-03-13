import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Tblsimdetails } from './Tblsimdetails';
import { IsString, Length } from 'class-validator';
import { Tblvehicle } from './Tblvehicle';
import { Tbllicencemanager } from './Tbllicencemanager';
import { Tbldeviceagentretailer } from './Tbldeviceagentretailer';
import { Tblappinfo } from './Tblappinfo';
import { Tbluserinformation } from './Tbluserinformation';
import { Tblalarm } from './Tblalarm';

@Index('DeviceId', ['deviceId'], {})
@Entity('tblgpsdevice')
export class Tblgpsdevice {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id?: number;

  @Column('varchar', { name: 'deviceId' })
  deviceId?: string;

  @Column('varchar', { name: 'IMEI', length: 100 })
  @IsString()
  @Length(15, 15)
  imei?: string;

  @Column('datetime', { name: 'CreatedDate', nullable: true })
  createdDate?: Date | null;

  @Column('varchar', { name: 'Type', nullable: true, length: 45 })
  type?: string | null;

  @Column('varchar', { name: 'Version', nullable: true, length: 200 })
  version?: string | null;

  @Column('varchar', { name: 'CreatedBy', nullable: true, length: 100 })
  createdBy?: string | null;

  @Column('varchar', { name: 'SimNum', nullable: true, length: 45 })
  simNum?: string | null;

  @Column('int', { name: 'idSalesAgent', nullable: true })
  idSalesAgent?: number | null;

  @ManyToOne(
    () => Tbluserinformation,
    (tbluserinformation) => tbluserinformation.agentGpsDevice
  )
  @JoinColumn([{ name: 'idSalesAgent', referencedColumnName: 'id' }])
  salesAgent?: Tbluserinformation;

  @Column('tinyint', { name: 'IsActive', nullable: true, default: () => "'0'" })
  isActive?: number | null;

  @Column('datetime', { name: 'ExpiryDate', nullable: true })
  expiryDate?: Date | null;

  @Column('varchar', { name: 'AppName', nullable: true })
  appName?: string | null;

  @Column('int', { name: 'idApp', nullable: true })
  idApp?: number | null;

  @ManyToOne(() => Tblappinfo, (tblappinfo) => tblappinfo.devices)
  @JoinColumn([{ name: 'idApp', referencedColumnName: 'id' }])
  app?: Tblappinfo;

  @Column('datetime', { name: 'ActivationDate', nullable: true })
  activationDate?: Date | null;

  @Column('varchar', {
    name: 'Company',
    nullable: true,
    length: 100,
    default: () => "'Maark'",
  })
  company?: string | null;

  @Column('varchar', { name: 'Status', nullable: true, length: 45 })
  status?: string | null;

  @Column('varchar', { name: 'Remark', nullable: true, length: 200 })
  remark?: string | null;

  @Column('varchar', { name: 'country', nullable: true, length: 100 })
  country?: string | null;

  @Column('varchar', { name: 'StateProvince', nullable: true, length: 100 })
  stateProvince?: string | null;

  @Column('varchar', { name: 'City', nullable: true, length: 100 })
  city?: string | null;

  @Column('int', { name: 'idSim', nullable: true })
  idSim?: number | null;

  @ManyToOne(() => Tblsimdetails, (tblsimdetails) => tblsimdetails.gpsdevice)
  @JoinColumn([{ name: 'idSim', referencedColumnName: 'id' }])
  simDetail?: Tblsimdetails;

  @OneToOne(() => Tblvehicle, (vehicle) => vehicle.device)
  @JoinColumn({ name: 'deviceId', referencedColumnName: 'deviceId' })
  vehicle?: Tblvehicle;

  @OneToMany(
    () => Tbllicencemanager,
    (licenceManager) => licenceManager.gpsDevice
  )
  @JoinColumn([{ name: 'deviceId', referencedColumnName: 'deviceId' }])
  licences?: Tbllicencemanager[];

  @OneToMany(
    () => Tbldeviceagentretailer,
    (tbldeviceagentretailer) => tbldeviceagentretailer.device
  )
  agentRetailerDistributor?: Tbldeviceagentretailer[];

  @OneToMany(() => Tblalarm, (tblalarm) => tblalarm.device)
  alarms?: Tblalarm[];

  // @OneToMany(() => TblGpsData2, (tblGpsData2) => tblGpsData2.device)
  // gpsData?: TblGpsData2[];
}
