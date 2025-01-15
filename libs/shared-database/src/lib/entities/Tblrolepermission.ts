import { Column, Entity, Index, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Tblrole } from "./Tblrole";
import { Tblpermission } from "./Tblpermission";

@Entity('tblrolepermission')
export class Tblrolepermission {
  @PrimaryGeneratedColumn()
  id?: number;

  @Column({ type: 'int', nullable: true })
  roleId?: number | null;

  @Column({ type: 'int', nullable: true })
  permissionId?: number | null;

  @ManyToOne(() => Tblrole, (role) => role.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roleId' })
  role?: Tblrole;

  @ManyToOne(() => Tblpermission, (permission) => permission.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'permissionId' })
  permission?: Tblpermission;

}
