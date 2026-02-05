import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'tblsimreplace' })
export class Tblsimreplace {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id?: number;

  @Column({ type: 'varchar', length: 200, name: 'OldSim', nullable: true })
  oldSim?: string;

  @Column({ type: 'varchar', length: 200, name: 'NewSim', nullable: true })
  newSim?: string;

  @Column({ type: 'int', name: 'idApp', nullable: true })
  idApp?: number;

  @Column({ type: 'varchar', length: 200, name: 'CreatedBy', nullable: true })
  createdBy?: string;

  @Column({ type: 'datetime', name: 'CreatedDate', nullable: true })
  createdDate?: Date;
}
