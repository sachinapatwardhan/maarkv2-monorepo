import { Column, Entity, Index, JoinColumn, ManyToOne, OneToOne, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { Tblrole } from "./Tblrole";
import { Tblpermission } from "./Tblpermission";

@Entity('tblrolepermission')
export class Tblrolepermission {
  // @PrimaryGeneratedColumn()
  // id?: number;

  @PrimaryColumn()
  roleId?: number | null;

  @PrimaryColumn()
  permissionId?: number | null;

  @ManyToOne(() => Tblrole, (role) => role.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roleId' })
  role?: Tblrole;

  @ManyToOne(() => Tblpermission, (permission) => permission.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'permissionId' })
  permission?: Tblpermission;

}
