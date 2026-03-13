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

@Index('deviceIdIdx', ['deviceId'], {})
@Entity('tbldeviceagentretailer', { schema: 'maarkdb' })
export class Tbldeviceagentretailer {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id?: number;

  @Column('int', { name: 'agentId', nullable: true })
  agentId?: number | null;

  @ManyToOne(() => Tbluserinformation, (user) => user.agentDevices)
  @JoinColumn({ name: 'agentId', referencedColumnName: 'id' })
  agent?: Tbluserinformation;

  @Column('int', { name: 'retailerId', nullable: true })
  retailerId?: number | null;

  @ManyToOne(() => Tbluserinformation, (user) => user.vehicles)
  @JoinColumn({ name: 'retailerId', referencedColumnName: 'id' })
  retailer?: Tbluserinformation;

  @Column('varchar', { name: 'deviceId', nullable: true })
  deviceId?: string | null;

  @ManyToOne(
    () => Tblgpsdevice,
    (tblgpsdevice) => tblgpsdevice.agentRetailerDistributor
  )
  @JoinColumn({ name: 'deviceId', referencedColumnName: 'deviceId' })
  device?: Tblgpsdevice;

  // @OneToOne(
  //   () => Tblgpsdevice,
  //   (tblgpsdevice) => tblgpsdevice.agentRetailerDistributor
  // )
  // @JoinColumn({ name: 'deviceId', referencedColumnName: 'deviceId' })
  // device?: Tblgpsdevice;

  @Column('datetime', { name: 'activatedDatetime', nullable: true })
  activatedDatetime?: Date | null;

  @Column('datetime', { name: 'expiryDatetime', nullable: true })
  expiryDatetime?: Date | null;

  @Column('datetime', { name: 'createdDatetime', nullable: true })
  createdDatetime?: Date | null;

  @Column('datetime', { name: 'lastModifiedDatetime', nullable: true })
  lastModifiedDatetime?: Date | null;

  @Column('varchar', { name: 'simSerial', nullable: true, length: 45 })
  simSerial?: string | null;

  @Column('int', { name: 'idDistributor', nullable: true })
  idDistributor?: number | null;

  @ManyToOne(() => Tbluserinformation, (user) => user.distributorDevices)
  @JoinColumn({ name: 'idDistributor', referencedColumnName: 'id' })
  distributor?: Tbluserinformation;
}
