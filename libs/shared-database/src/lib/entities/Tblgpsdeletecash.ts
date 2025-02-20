import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('tblgpsdeletecash')
export class TblGpsDeleteCash {
  @PrimaryGeneratedColumn()
  Id?: number;

  @Column({ type: 'int', nullable: true })
  idVehicle?: number | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  DeviceId?: string | null;

  @Column({ type: 'int', nullable: true })
  idUser?: number | null;

  @Column({ type: 'varchar', length: 45, nullable: true })
  Status?: string | null;

  @CreateDateColumn({ type: 'datetime', nullable: true })
  CreatedDate?: Date | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  CreatedBy?: string | null;

  @UpdateDateColumn({ type: 'datetime', nullable: true })
  ModifiedDate?: Date | null;

  @Column({ type: 'varchar', length: 45, nullable: true })
  RequestType?: string | null;
}


