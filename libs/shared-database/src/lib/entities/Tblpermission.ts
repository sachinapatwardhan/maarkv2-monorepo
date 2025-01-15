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

  // @OneToMany(() => Tblrolepermission, (rolePermission) => rolePermission.permission)
  // rolePermissions?: Tblrolepermission[];
  
  @ManyToMany( () => Tblrole, (tblrole) => tblrole.permissions)
  @JoinTable({
    name: "tblrolepermission",
    joinColumns: [{ name: "permissionId", referencedColumnName: "id" }],
    inverseJoinColumns: [{ name: "roleId", referencedColumnName: "id" }],
    schema: "maarkdb",
  })
  roles?: Tblrole[];


}
