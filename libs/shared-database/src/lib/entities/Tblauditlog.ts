import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('tblauditlog')
export class TblAuditLog {
  @PrimaryGeneratedColumn()
  id?: number;

  @Column({ type: 'varchar', length: 45, nullable: true })
  type?: string;

  @Column({ type: 'varchar', length: 250, nullable: true })
  createdby?: string;

  @CreateDateColumn({ type: 'datetime', nullable: true })
  createddate?: Date;

  @Column({ type: 'longtext', nullable: true })
  message?: string;
}
