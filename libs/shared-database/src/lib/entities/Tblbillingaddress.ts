import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Tblcountrymgmt } from './Tblcountrymgmt';
import { Tblcountrystatemgmt } from './Tblcountrystatemgmt';

@Entity({ name: 'tblbillingaddress' })
export class Tblbillingaddress {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int' })
  id?: number;

  @Column({ name: 'idUser', type: 'int', nullable: true })
  idUser?: number | null;

  @Column({ name: 'FirstName', type: 'varchar', length: 50, nullable: true })
  firstName?: string | null;

  @Column({ name: 'LastName', type: 'varchar', length: 50, nullable: true })
  lastName?: string | null;

  @Column({ name: 'Address1', type: 'longtext' })
  address1?: string;

  @Column({ name: 'Address2', type: 'longtext', nullable: true })
  address2?: string | null;

  @Column({ name: 'CompanyName', type: 'varchar', length: 100, nullable: true })
  companyName?: string | null;

  @Column({ name: 'City', type: 'varchar', length: 100, nullable: true })
  city?: string;

  @Column({ name: 'PostCode', type: 'varchar', length: 10, nullable: true })
  postCode?: string;

  @Column({ name: 'Email', type: 'varchar', length: 100 })
  email?: string;

  @Column({ name: 'PhoneNo', type: 'varchar', length: 16 })
  phoneNo?: string;

  @Column({ name: 'IsDeleted', type: 'tinyint', width: 1, nullable: true })
  isDeleted?: boolean | null;

  // ------------------- Relations -------------------

  @ManyToOne(() => Tblcountrymgmt, (country) => country.id, {
    nullable: true,
  })
  @JoinColumn({ name: 'idCountry' })
  country?: Tblcountrymgmt | null;

  @ManyToOne(() => Tblcountrystatemgmt, (state) => state.billingAddresses, {
    nullable: true,
  })
  @JoinColumn({ name: 'idState' })
  state?: Tblcountrystatemgmt | null;
}
