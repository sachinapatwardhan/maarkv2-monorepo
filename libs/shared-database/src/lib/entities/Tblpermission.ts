import { Column, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Tblrolepermission } from "./Tblrolepermission";
import { Tblrole } from "./Tblrole";

@Entity("tblpermission", { schema: "maarkdb" })
export class Tblpermission {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("varchar", { name: "code", unique: true, length: 255 })
  code?: string;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description?: string | null;

  @OneToMany(() => Tblrolepermission, (rolePermission) => rolePermission.permission)
  permissionRoles?: Tblrolepermission[];
  
  get groupName(): (string|undefined) {
    return this.code?.split('.')[0];
  }
  
  

}
