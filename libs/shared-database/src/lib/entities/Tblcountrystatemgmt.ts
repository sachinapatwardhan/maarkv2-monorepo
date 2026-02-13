import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Tblcountrymgmt } from './Tblcountrymgmt';
import { Tblbillingaddress } from './Tblbillingaddress';

@Entity({ name: 'tblcountrystatemgmt' })
export class Tblcountrystatemgmt {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int' })
  id?: number;

  @Column({ name: 'Name', type: 'varchar', length: 50 })
  name?: string;

  @Column({ name: 'ShortName', type: 'varchar', length: 10, nullable: true })
  shortName?: string | null;

  @Column({ name: 'Seq', type: 'int', nullable: true })
  seq?: number | null;

  @Column({ name: 'CreatedBy', type: 'varchar', length: 250, nullable: true })
  createdBy?: string | null;

  @Column({ name: 'CreatedDate', type: 'datetime', nullable: true })
  createdDate?: Date | null;

  @Column({ name: 'ModifiedBy', type: 'varchar', length: 250, nullable: true })
  modifiedBy?: string | null;

  @Column({ name: 'ModifiedDate', type: 'datetime', nullable: true })
  modifiedDate?: Date | null;

  // ------------------- Relations -------------------

  @ManyToOne(() => Tblcountrymgmt, (country) => country.id, {
    nullable: false,
  })
  @JoinColumn({ name: 'idCountry' })
  country?: Tblcountrymgmt;

  @OneToMany(() => Tblbillingaddress, (b) => b.state)
  billingAddresses?: Tblbillingaddress[];
}
