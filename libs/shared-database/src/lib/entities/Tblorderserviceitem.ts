import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Tblorderservice } from './Tblorderservice';
import { Tblorderservicestatus } from './Tblorderservicestatus';

@Index('FK_tblorderserviceitem_tblOrderservice', ['orderId'], {})
@Index('FK_tblorderserviceitem_tblOrderStatus', ['idOrderStatus'], {})
@Entity('tblorderserviceitem', { schema: 'maarkdb' })
export class Tblorderserviceitem {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id?: number;

  @ManyToOne(() => Tblorderservice)
  @JoinColumn({ name: 'OrderId' })
  order?: Tblorderservice;

  @Column('int', { name: 'OrderId' })
  orderId!: number;

  @Column('int', { name: 'ProductId', nullable: true })
  productId?: number | null;

  @Column('varchar', { name: 'ProductName', nullable: true, length: 250 })
  productName?: string | null;

  @ManyToOne(() => Tblorderservicestatus)
  @JoinColumn({ name: 'idOrderStatus' })
  orderStatus?: Tblorderservicestatus;

  @Column('int', { name: 'idOrderStatus', nullable: true })
  idOrderStatus?: number | null;

  @Column('int', { name: 'Quantity', nullable: true })
  quantity?: number | null;

  @Column('decimal', {
    name: 'UnitPriceInclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  unitPriceInclTax?: number | null;

  @Column('decimal', {
    name: 'UnitPriceExclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  unitPriceExclTax?: number | null;

  @Column('decimal', {
    name: 'PriceInclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  priceInclTax?: number | null;

  @Column('decimal', {
    name: 'PriceExclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  priceExclTax?: number | null;

  @Column('decimal', {
    name: 'DiscountAmountInclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  discountAmountInclTax?: number | null;

  @Column('decimal', {
    name: 'DiscountAmountExclTax',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  discountAmountExclTax?: number | null;

  @Column('decimal', {
    name: 'OriginalProductCost',
    nullable: true,
    precision: 16,
    scale: 2,
  })
  originalProductCost?: number | null;

  @Column('varchar', {
    name: 'AttributeDescription',
    nullable: true,
    length: 500,
  })
  attributeDescription?: string | null;

  @Column('longtext', { name: 'AttributesXml', nullable: true })
  attributesXml?: string | null;

  @Column('int', { name: 'DownloadCount', nullable: true })
  downloadCount?: number | null;

  @Column('tinyint', { name: 'IsDownloadActivated', nullable: true, width: 1 })
  isDownloadActivated?: boolean | null;

  @Column('int', { name: 'LicenseDownloadId', nullable: true })
  licenseDownloadId?: number | null;

  @Column('varchar', { name: 'ItemWeight', nullable: true, length: 50 })
  itemWeight?: string | null;

  @Column('varchar', { name: 'UOM', nullable: true, length: 50 })
  uom?: string | null;

  @Column('varchar', { name: 'sku', nullable: true, length: 25 })
  sku?: string | null;

  @Column('datetime', { name: 'ModifiedDate', nullable: true })
  modifiedDate?: Date | null;

  @Column('varchar', { name: 'Attribute', nullable: true, length: 500 })
  attribute?: string | null;

  @Column('varchar', { name: 'AttributeValue', nullable: true, length: 500 })
  attributeValue?: string | null;
}
