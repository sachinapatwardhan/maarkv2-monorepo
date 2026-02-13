import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'tblorderstatus' })
export class Tblorderstatus {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int' })
  id?: number;

  @Column({ name: 'OrderStatus', type: 'varchar', length: 20 })
  orderStatus?: string;
}
