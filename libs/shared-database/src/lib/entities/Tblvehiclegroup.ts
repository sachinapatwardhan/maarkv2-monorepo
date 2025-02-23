import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Tbluserinformation } from './Tbluserinformation';
import { Tblvehicle } from './Tblvehicle';

@Entity('tblvehiclegroup')
export class TblVehicleGroup {
  @PrimaryGeneratedColumn()
  id?: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  groupName?: string;

  @Column({ type: 'int', nullable: true })
  idUser?: number;

  @ManyToOne(() => Tbluserinformation, (user) => user.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUser' })
  user?: Tbluserinformation;

  @CreateDateColumn({ type: 'datetime', nullable: true })
  createdDate?: Date;

  @Column({ type: 'varchar', length: 45, nullable: true })
  createdBy?: string;

  @OneToMany(() => Tblvehicle, (tblvehicle) => tblvehicle.group)
  vehicles?: Tblvehicle[];
}


