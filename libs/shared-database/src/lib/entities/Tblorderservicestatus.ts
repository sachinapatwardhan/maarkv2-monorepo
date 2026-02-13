import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('tblorderservicestatus', { schema: 'maarkdb' })
export class Tblorderservicestatus {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id?: number;

  @Column('varchar', { name: 'OrderStatus', length: 20 })
  orderStatus!: string;
}
