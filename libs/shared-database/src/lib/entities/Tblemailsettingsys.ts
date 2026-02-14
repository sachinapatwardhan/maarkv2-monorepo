import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('tblemailsettingsys')
export class TblEmailSettingSys {
  @PrimaryGeneratedColumn({ name: 'id' })
  id?: number;

  @Column({
    name: 'DefaultEmailFrom',
    type: 'varchar',
    length: 250,
    nullable: true,
  })
  defaultEmailFrom?: string;

  @Column({ name: 'SMTPService', type: 'varchar', length: 250, nullable: true })
  smtpService?: string;

  @Column({ name: 'SMTPhost', type: 'varchar', length: 250, nullable: true })
  smtpHost?: string;

  @Column({ name: 'SMTPuser', type: 'varchar', length: 250, nullable: true })
  smtpUser?: string;

  @Column({ name: 'SMTPpass', type: 'varchar', length: 250, nullable: true })
  smtpPass?: string;

  @Column({ name: 'IdApp', type: 'int', nullable: true })
  idApp?: number;
}

