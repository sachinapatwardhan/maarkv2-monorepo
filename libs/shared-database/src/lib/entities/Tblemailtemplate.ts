import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('tblemailtemplate')
export class TblEmailTemplate {
  @PrimaryGeneratedColumn()
  id?: number;

  @Column({ type: 'varchar', length: 50 })
  type?: string;

  @Column({ type: 'varchar', length: 150 })
  emailSubject?: string;

  @Column({ type: 'longtext', nullable: true })
  emailBody?: string;

  @Column({ type: 'varchar', length: 250, nullable: true })
  emailFrom?: string;
  
}
