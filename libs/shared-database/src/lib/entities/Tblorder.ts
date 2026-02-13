import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Tbluserinformation } from './Tbluserinformation';
import { Tblbillingaddress } from './Tblbillingaddress';
import { Tblcountrymgmt } from './Tblcountrymgmt';
import { Tblcountrystatemgmt } from './Tblcountrystatemgmt';
import { Tblorderstatus } from './Tblorderstatus';

@Entity('tblorder')
export class TblOrder {
  @PrimaryGeneratedColumn({ name: 'id' })
  id!: number;

  // ---------------- FK RELATIONS ----------------

  @ManyToOne(() => Tbluserinformation)
  @JoinColumn({ name: 'CustomerId' })
  customer?: Tbluserinformation;

  @Column({ name: 'CustomerId', nullable: true })
  customerId?: number;

  @ManyToOne(() => Tblbillingaddress)
  @JoinColumn({ name: 'BillingAddressId' })
  billingAddress?: Tblbillingaddress;

  @Column({ name: 'BillingAddressId' })
  billingAddressId?: number;

  @ManyToOne(() => Tblcountrymgmt)
  @JoinColumn({ name: 'ShippidCountry' })
  shippCountry?: Tblcountrymgmt;

  @Column({ name: 'ShippidCountry', nullable: true })
  shippCountryId?: number;

  @ManyToOne(() => Tblcountrystatemgmt)
  @JoinColumn({ name: 'ShippidState' })
  shippState?: Tblcountrystatemgmt;

  @Column({ name: 'ShippidState', nullable: true })
  shippStateId?: number;

  @ManyToOne(() => Tblorderstatus)
  @JoinColumn({ name: 'OrderStatusId' })
  orderStatus?: Tblorderstatus;

  @Column({ name: 'OrderStatusId', nullable: true })
  orderStatusId?: number;

  // ---------------- NORMAL COLUMNS ----------------

  @Column({ name: 'CustomerPO', length: 50, nullable: true })
  customerPO?: string;

  @Column({ name: 'ShippFirstName', length: 50, nullable: true })
  shippFirstName?: string;

  @Column({ name: 'ShippLastName', length: 50, nullable: true })
  shippLastName?: string;

  @Column({ name: 'ShippAddress1', type: 'longtext', nullable: true })
  shippAddress1?: string;

  @Column({ name: 'ShippAddress2', type: 'longtext', nullable: true })
  shippAddress2?: string;

  @Column({ name: 'ShippidCity', length: 255, nullable: true })
  shippCity?: string;

  @Column({ name: 'ShippPostCode', length: 10, nullable: true })
  shippPostCode?: string;

  @Column({ name: 'ShippCompanyName', length: 255, nullable: true })
  shippCompanyName?: string;

  @Column({ name: 'ShippPhoneNo', length: 20, nullable: true })
  shippPhoneNo?: string;

  @Column({ name: 'OrderNotes', type: 'longtext', nullable: true })
  orderNotes?: string;

  @Column({ name: 'ImageUrl', length: 255, nullable: true })
  imageUrl?: string;

  @Column({
    name: 'OrderTotal',
    type: 'decimal',
    precision: 16,
    scale: 2,
    nullable: true,
  })
  orderTotal?: number;

  @Column({
    name: 'OrderTax',
    type: 'decimal',
    precision: 16,
    scale: 2,
    nullable: true,
  })
  orderTax?: number;

  @Column({
    name: 'RefundedAmount',
    type: 'decimal',
    precision: 16,
    scale: 2,
    nullable: true,
  })
  refundedAmount?: number;

  @Column({ name: 'PaymentMethodSystemName', length: 50, nullable: true })
  paymentMethodSystemName?: string;

  @Column({ name: 'CustomerCurrencyCode', length: 50, nullable: true })
  customerCurrencyCode?: string;

  @Column({
    name: 'CurrencyRate',
    type: 'decimal',
    precision: 16,
    scale: 2,
    nullable: true,
  })
  currencyRate?: number;

  @Column({ name: 'CustomerIp', length: 50, nullable: true })
  customerIp?: string;

  @Column({ name: 'Deleted', type: 'tinyint', width: 1, nullable: true })
  deleted?: boolean;

  @Column({ name: 'CreatedBy', length: 255, nullable: true })
  createdBy?: string;

  @Column({ name: 'CreatedOnUtc', type: 'datetime' })
  createdOnUtc?: Date;

  @Column({ name: 'ModifiedDate', type: 'datetime', nullable: true })
  modifiedDate?: Date;

  @Column({ name: 'ExpiryDate', type: 'datetime', nullable: true })
  expiryDate?: Date;

  @Column({ name: 'PaidDateUtc', type: 'datetime', nullable: true })
  paidDateUtc?: Date;

  @Column({ name: 'ShippingMethod', length: 50, nullable: true })
  shippingMethod?: string;

  @Column({ name: 'TrackingNumber', length: 50, nullable: true })
  trackingNumber?: string;

  @Column({ name: 'Terms', type: 'longtext', nullable: true })
  terms?: string;
}
