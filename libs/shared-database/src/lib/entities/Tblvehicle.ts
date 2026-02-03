import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Tbluserinformation } from './Tbluserinformation';
import { Tblgpsdevice } from './Tblgpsdevice';
import { Tblvehicletype } from './Tblvehicletype';
import { Tblappinfo } from './Tblappinfo';
import { TblVehicleGroup } from './Tblvehiclegroup';
import { Expose } from 'class-transformer';

@Entity('tblvehicle')
export class Tblvehicle {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id?: number;

  @Column('int', { name: 'iduser', nullable: true })
  idUser?: number | null;

  @ManyToOne(
    () => Tbluserinformation,
    (tbluserinformation) => tbluserinformation.vehicles
  )
  @JoinColumn([{ name: 'iduser', referencedColumnName: 'id' }])
  user?: Tbluserinformation;

  @Column('varchar', { name: 'deviceId', nullable: true })
  deviceId?: string | null;

  @OneToOne(() => Tblgpsdevice, (device) => device.vehicle)
  @JoinColumn({ name: 'deviceId', referencedColumnName: 'deviceId' }) // Map deviceId in both tables
  device?: Tblgpsdevice;

  @Column('varchar', { name: 'Name', nullable: true, length: 200 })
  name?: string | null;

  @Column('varchar', { name: 'DeviceType', nullable: true, length: 45 })
  deviceType?: string | null;

  @ManyToOne(() => Tblvehicletype, (vehicle) => vehicle.vehicles)
  @JoinColumn([{ name: 'idtype', referencedColumnName: 'id' }])
  vehicleType?: Tblvehicletype;

  @Column('datetime', { name: 'renewaldate', nullable: true })
  renewaldate?: Date | null;

  @Column('tinyint', {
    name: 'IsOnline',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isOnline?: boolean | null;

  @Column('datetime', { name: 'HandshakDatetime', nullable: true })
  handshakDatetime?: Date | null;

  @Column('datetime', { name: 'CreatedDate', nullable: true })
  createdDate?: Date | null;

  @Column('decimal', {
    name: 'MaxSpeed',
    nullable: true,
    precision: 18,
    scale: 4,
    default: () => "'0.0000'",
  })
  maxSpeed?: string | null;

  @Column('tinyint', {
    name: 'IsACC',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isAcc?: boolean | null;

  @Column('int', { name: 'BatteryPercentage', nullable: true })
  batteryPercentage?: number | null;

  @Column('varchar', { name: 'CreatedBy', nullable: true, length: 100 })
  createdBy?: string | null;

  @Column('datetime', { name: 'ModifiedDate', nullable: true })
  modifiedDate?: Date | null;

  @Column('varchar', { name: 'ModifiedBy', nullable: true, length: 100 })
  modifiedBy?: string | null;

  @Column('int', { name: 'SleepMode', nullable: true, default: () => "'0'" })
  sleepMode?: number | null;

  @Column('int', {
    name: 'GPRSInterval',
    nullable: true,
    default: () => "'10'",
  })
  gprsInterval?: number | null;

  @Column('int', {
    name: 'GPRSStopInterval',
    nullable: true,
    default: () => "'0'",
  })
  gprsStopInterval?: number | null;

  @Column('int', { name: 'Arm', nullable: true, default: () => "'0'" })
  arm?: number | null;

  @Column('int', { name: 'OdoMeter', nullable: true, default: () => "'0'" })
  odoMeter?: number | null;

  @Column('int', {
    name: 'HeartbeatInterval',
    nullable: true,
    default: () => "'1'",
  })
  heartbeatInterval?: number | null;

  @Column('int', { name: 'Relay', nullable: true, default: () => "'0'" })
  relay?: number | null;

  @Column('int', { name: 'Siren', nullable: true, default: () => "'0'" })
  siren?: number | null;

  @Column('int', { name: 'UserDefined', nullable: true, default: () => "'0'" })
  userDefined?: number | null;

  @Column('int', { name: 'DoorLock', nullable: true, default: () => "'0'" })
  doorLock?: number | null;

  @Column('int', { name: 'DoorUnlock', nullable: true, default: () => "'0'" })
  doorUnlock?: number | null;

  @Column('varchar', { name: 'TimeZone', nullable: true, length: 100 })
  timeZone?: string | null;

  @Column('tinyint', {
    name: 'IsDelete',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isDelete?: boolean | null;

  @Column('int', { name: 'idSalesAgent', nullable: true })
  idSalesAgent?: number | null;

  @Column('int', {
    name: 'LastArmSetting',
    nullable: true,
    default: () => "'0'",
  })
  lastArmSetting?: number | null;

  @Column('tinyint', {
    name: 'IsShared',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isShared?: boolean | null;

  @Column('datetime', { name: 'InsurenceDate', nullable: true })
  insurenceDate?: Date | null;

  @Column('datetime', { name: 'PUCDate', nullable: true })
  pucDate?: Date | null;

  @Column('int', { name: 'Movement', nullable: true, default: () => "'0'" })
  movement?: number | null;

  @Column('decimal', {
    name: 'ACC',
    nullable: true,
    precision: 18,
    scale: 2,
    default: () => "'0.00'",
  })
  acc?: number | null;

  @Column('varchar', { name: 'ShareCode', nullable: true, length: 45 })
  shareCode?: string | null;

  @Column('tinyint', {
    name: 'IsPowercutoff',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isPowercutoff?: boolean | null;

  @Column('varchar', {
    name: 'DeviceCompany',
    nullable: true,
    length: 100,
    default: () => "'Maark'",
  })
  deviceCompany?: string | null;

  @Column('int', { name: 'IdleMinute', nullable: true, default: () => "'3'" })
  idleMinute?: number | null;

  @Column('tinyint', {
    name: 'IsFuel',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isFuel?: boolean | null;

  @Column('decimal', {
    name: 'FuelRatio',
    nullable: true,
    precision: 18,
    scale: 2,
    default: () => "'4.70'",
  })
  fuelRatio?: string | null;

  @Column('decimal', {
    name: 'FuelCapacity',
    nullable: true,
    precision: 18,
    scale: 2,
    default: () => "'90.00'",
  })
  fuelCapacity?: string | null;

  @Column('decimal', {
    name: 'FuelEmpty',
    nullable: true,
    precision: 18,
    scale: 2,
    default: () => "'40.00'",
  })
  fuelEmpty?: string | null;

  @Column('tinyint', {
    name: 'IsFule',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isFule?: boolean | null;

  @Column('int', { name: 'IdMaintenance', nullable: true })
  idMaintenance?: number | null;

  @Column('varchar', { name: 'ModelName', nullable: true, length: 100 })
  modelName?: string | null;

  @Column('int', { name: 'Capacity', nullable: true })
  capacity?: number | null;

  @Column('tinyint', {
    name: 'IsMaintenance',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isMaintenance?: boolean | null;

  @Column('tinyint', {
    name: 'IsIgnition',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isIgnition?: boolean | null;

  @Column('tinyint', {
    name: 'IsEmail',
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  isEmail?: boolean | null;

  @Column('varchar', {
    name: 'PUCNo',
    nullable: true,
    length: 100,
    default: () => "'0'",
  })
  pucNo?: string | null;

  @Column('varchar', {
    name: 'RCNo',
    nullable: true,
    length: 100,
    default: () => "'0'",
  })
  rcNo?: string | null;

  @Column('varchar', {
    name: 'LicenceNo',
    nullable: true,
    length: 100,
    default: () => "'0'",
  })
  licenceNo?: string | null;

  @Column('varchar', {
    name: 'Insurence',
    nullable: true,
    length: 100,
    default: () => "'0'",
  })
  insurence?: string | null;

  @Column('varchar', {
    name: 'DriverName',
    nullable: true,
    length: 100,
    default: () => "'0'",
  })
  driverName?: string | null;

  @Column('varchar', {
    name: 'FuleType',
    nullable: true,
    length: 100,
    default: () => "'0'",
  })
  fuleType?: string | null;

  @Column('varchar', {
    name: 'FuelCost',
    nullable: true,
    length: 100,
    default: () => "'0'",
  })
  fuelCost?: string | null;

  @Column('varchar', {
    name: 'Average',
    nullable: true,
    length: 100,
    default: () => "'0'",
  })
  average?: string | null;

  @Column('int', { name: 'idApp', nullable: true })
  idApp!: number | null;

  @ManyToOne(() => Tblappinfo, (tblappinfo) => tblappinfo.users)
  @JoinColumn([{ name: 'idApp', referencedColumnName: 'id' }])
  app?: Tblappinfo;

  @Column('int', { name: 'IdGroup', nullable: true })
  idGroup?: number | null;

  @ManyToOne(() => TblVehicleGroup, (vehiclegroup) => vehiclegroup.vehicles)
  @JoinColumn([{ name: 'IdGroup', referencedColumnName: 'id' }])
  group?: TblVehicleGroup;

  @Expose()
  get statusColor(): string {
    return this.isOnline ? 'grid-icon-edit' : 'grid-icon-delete';
  }
}
