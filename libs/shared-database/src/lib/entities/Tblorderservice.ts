import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Tblappinfo } from './Tblappinfo';
import { Tbluserinformation } from './Tbluserinformation';
import { Tblbillingaddress } from './Tblbillingaddress';
import { Tblcountrymgmt } from './Tblcountrymgmt';
import { Tblcountrystatemgmt } from './Tblcountrystatemgmt';
import { Tblorderservicestatus } from './Tblorderservicestatus';

@Index('FK_tblorderservice_tblBillingAddress', ['billingAddressId'], {})
@Index('FK_tblorderservice_tblCountryMgmt', ['shippidCountry'], {})
@Index('FK_tblorderservice_tblCountryStateMgmt', ['shippidState'], {})
@Index('FK_tblorderservice_tblOrderStatus', ['orderStatusId'], {})
@Entity('tblorderservice', { schema: 'maarkdb' })
export class Tblorderservice {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id?: number;

  @ManyToOne(() => Tblorderservicestatus)
  @JoinColumn({ name: 'OrderStatusId' })
  orderStatus?: Tblorderservicestatus;

  @ManyToOne(() => Tbluserinformation)
  @JoinColumn({ name: 'CustomerId' })
  customer?: Tbluserinformation;

  @Column('int', { name: 'CustomerId', nullable: true })
  customerId?: number | null;

  @Column('varchar', { name: 'CustomerPO', nullable: true, length: 50 })
  customerPO?: string | null;

  @ManyToOne(() => Tblbillingaddress)
  @JoinColumn({ name: 'BillingAddressId' })
  billingAddress?: Tblbillingaddress;

  @Column('int', { name: 'BillingAddressId', nullable: true })
  billingAddressId?: number | null;

  @Column('varchar', { name: 'ShippFirstName', nullable: true, length: 50 })
  shippFirstName?: string | null;

  @Column('varchar', { name: 'ShippLastName', nullable: true, length: 50 })
  shippLastName?: string | null;

  @Column('longtext', { name: 'ShippAddress1', nullable: true })
  shippAddress1?: string | null;

  @Column('longtext', { name: 'ShippAddress2', nullable: true })
  shippAddress2?: string | null;

  @ManyToOne(() => Tblcountrymgmt)
  @JoinColumn({ name: 'ShippidCountry' })
  shippCountry?: Tblcountrymgmt;

  @Column('int', { name: 'ShippidCountry', nullable: true })
  shippidCountry?: number | null;

  @ManyToOne(() => Tblcountrystatemgmt)
  @JoinColumn({ name: 'ShippidState' })
  shippState?: Tblcountrystatemgmt;

  @Column('int', { name: 'ShippidState', nullable: true })
  shippidState?: number | null;

  @Column('varchar', { name: 'ShippidCity', nullable: true, length: 255 })
  shippidCity?: string | null;

  @Column('varchar', { name: 'ShippPostCode', nullable: true, length: 10 })
  shippPostCode?: string | null;

  @Column('varchar', { name: 'ShippCompanyName', nullable: true, length: 255 })
  shippCompanyName?: string | null;

  @Column('longtext', { name: 'OrderNotes', nullable: true })
  orderNotes?: string | null;

  @Column('int', { name: 'OrderStatusId', nullable: true })
  orderStatusId?: number | null;

  @Column('varchar', { name: 'ImageUrl', nullable: true, length: 255 })
  imageUrl?: string | null;

  @Column('int', { name: 'ShippingStatusId', nullable: true })
  shippingStatusId?: number | null;

  @Column('int', { name: 'PaymentStatusId', nullable: true })
  paymentStatusId?: number | null;

  @Column('varchar', {
    name: 'PaymentMethodSystemName',
    nullable: true,
    length: 250,
  })
  paymentMethodSystemName?: string | null;

  @Column('varchar', {
    name: 'CustomerCurrencyCode',
    nullable: true,
    length: 50,
  })
  customerCurrencyCode?: string | null;

  @Column('decimal', {
    name: 'CurrencyRate',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  currencyRate?: number | null;

  @Column('int', { name: 'CustomerTaxDisplayTypeId', nullable: true })
  customerTaxDisplayTypeId?: number | null;

  @Column('varchar', { name: 'VatNumber', nullable: true, length: 50 })
  vatNumber?: string | null;

  @Column('decimal', {
    name: 'OrderSubtotalInclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderSubtotalInclTax?: number | null;

  @Column('decimal', {
    name: 'OrderSubtotalExclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderSubtotalExclTax?: number | null;

  @Column('decimal', {
    name: 'OrderSubTotalDiscountInclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderSubTotalDiscountInclTax?: number | null;

  @Column('decimal', {
    name: 'OrderSubTotalDiscountExclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderSubTotalDiscountExclTax?: number | null;

  @Column('decimal', {
    name: 'OrderShippingInclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderShippingInclTax?: number | null;

  @Column('decimal', {
    name: 'OrderShippingExclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderShippingExclTax?: number | null;

  @Column('decimal', {
    name: 'PaymentMethodAdditionalFeeInclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  paymentMethodAdditionalFeeInclTax?: number | null;

  @Column('decimal', {
    name: 'PaymentMethodAdditionalFeeExclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  paymentMethodAdditionalFeeExclTax?: number | null;

  @Column('decimal', {
    name: 'TaxRates',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  taxRates?: number | null;

  @Column('decimal', {
    name: 'OrderTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderTax?: number | null;

  @Column('decimal', {
    name: 'OrderDiscount',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderDiscount?: number | null;

  @Column('decimal', {
    name: 'OrderTotal',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  orderTotal?: number | null;

  @Column('decimal', {
    name: 'RefundedAmount',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  refundedAmount?: number | null;

  @Column('int', { name: 'RewardPointsWereAdded', nullable: true })
  rewardPointsWereAdded?: number | null;

  @Column('varchar', {
    name: 'CheckoutAttributeDescription',
    nullable: true,
    length: 500,
  })
  checkoutAttributeDescription?: string | null;

  @Column('longtext', { name: 'CheckoutAttributesXml', nullable: true })
  checkoutAttributesXml?: string | null;

  @Column('int', { name: 'CustomerLanguageId', nullable: true })
  customerLanguageId?: number | null;

  @Column('int', { name: 'AffiliateId', nullable: true })
  affiliateId?: number | null;

  @Column('varchar', { name: 'CustomerIp', nullable: true, length: 50 })
  customerIp?: string | null;

  @Column('tinyint', {
    name: 'AllowStoringCreditCardNumber',
    nullable: true,
    width: 1,
  })
  allowStoringCreditCardNumber?: boolean | null;

  @Column('varchar', { name: 'CardType', nullable: true, length: 50 })
  cardType?: string | null;

  @Column('varchar', { name: 'CardName', nullable: true, length: 50 })
  cardName?: string | null;

  @Column('varchar', { name: 'CardNumber', nullable: true, length: 50 })
  cardNumber?: string | null;

  @Column('varchar', {
    name: 'MaskedCreditCardNumber',
    nullable: true,
    length: 50,
  })
  maskedCreditCardNumber?: string | null;

  @Column('int', { name: 'CardCvv2', nullable: true })
  cardCvv2?: number | null;

  @Column('int', { name: 'CardExpirationMonth', nullable: true })
  cardExpirationMonth?: number | null;

  @Column('int', { name: 'CardExpirationyear', nullable: true })
  cardExpirationyear?: number | null;

  @Column('int', { name: 'AuthorizationTransactionId', nullable: true })
  authorizationTransactionId?: number | null;

  @Column('varchar', {
    name: 'AuthorizationTransactionCode',
    nullable: true,
    length: 50,
  })
  authorizationTransactionCode?: string | null;

  @Column('varchar', {
    name: 'AuthorizationTransactionResult',
    nullable: true,
    length: 50,
  })
  authorizationTransactionResult?: string | null;

  @Column('int', { name: 'CaptureTransactionId', nullable: true })
  captureTransactionId?: number | null;

  @Column('varchar', {
    name: 'CaptureTransactionResult',
    nullable: true,
    length: 50,
  })
  captureTransactionResult?: string | null;

  @Column('int', { name: 'SubscriptionTransactionId', nullable: true })
  subscriptionTransactionId?: number | null;

  @ManyToOne(() => Tblappinfo)
  @JoinColumn({ name: 'SubscriptionTransactionId' })
  app?: Tblappinfo;

  @Column('varchar', {
    name: 'PurchaseOrderNumber',
    nullable: true,
    length: 50,
  })
  purchaseOrderNumber?: string | null;

  @Column('datetime', { name: 'PaidDateUtc', nullable: true })
  paidDateUtc?: Date | null;

  @Column('varchar', { name: 'ShippingMethod', nullable: true, length: 50 })
  shippingMethod?: string | null;

  @Column('varchar', {
    name: 'ShippingRateComputationMethodSystemName',
    nullable: true,
    length: 50,
  })
  shippingRateComputationMethodSystemName?: string | null;

  @Column('varchar', { name: 'Courier', nullable: true, length: 255 })
  courier?: string | null;

  @Column('varchar', { name: 'TrackingNumber', nullable: true, length: 50 })
  trackingNumber?: string | null;

  @Column('longtext', { name: 'CustomValuesXml', nullable: true })
  customValuesXml?: string | null;

  @Column('tinyint', { name: 'Deleted', nullable: true, width: 1 })
  deleted?: boolean | null;

  @Column('longtext', { name: 'Terms', nullable: true })
  terms?: string | null;

  @Column('varchar', { name: 'CreatedBy', nullable: true, length: 255 })
  createdBy?: string | null;

  @Column('datetime', { name: 'CreatedOnUtc' })
  createdOnUtc!: Date;

  @Column('int', { name: 'AuthorizeWorkId', nullable: true })
  authorizeWorkId?: number | null;

  @Column('datetime', { name: 'ModifiedDate', nullable: true })
  modifiedDate?: Date | null;

  @Column('int', { name: 'MerchantId', nullable: true })
  merchantId?: number | null;

  @Column('varchar', { name: 'P1', nullable: true, length: 50 })
  p1?: string | null;

  @Column('varchar', { name: 'P2', nullable: true, length: 50 })
  p2?: string | null;

  @Column('varchar', { name: 'P3', nullable: true, length: 50 })
  p3?: string | null;

  @Column('varchar', { name: 'P4', nullable: true, length: 50 })
  p4?: string | null;

  @Column('varchar', { name: 'SettlementCur', nullable: true, length: 45 })
  settlementCur?: string | null;

  @Column('decimal', {
    name: 'ProcessingCharges',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  processingCharges?: number | null;

  @Column('varchar', {
    name: 'ExpiryDurationType',
    nullable: true,
    length: 250,
  })
  expiryDurationType?: string | null;

  @Column('int', { name: 'ExpiryDurationValue', nullable: true })
  expiryDurationValue?: number | null;

  @Column('datetime', { name: 'ExpiryDate', nullable: true })
  expiryDate?: Date | null;

  @Column('longtext', { name: 'Remark', nullable: true })
  remark?: string | null;
}
