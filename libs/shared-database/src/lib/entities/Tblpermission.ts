import { Column, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Tblrolepermission } from "./Tblrolepermission";
import { Tblrole } from "./Tblrole";
import { Expose } from "class-transformer";

@Entity("tblpermission")
export class Tblpermission {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("varchar", { name: "code", unique: true, length: 255 })
  code?: string;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description?: string | null;

  @OneToMany(() => Tblrolepermission, (tblrolepermission) => tblrolepermission.permission)
  permissionRoles?: Tblrolepermission[];
  
  get groupName(): (string|undefined) {
    return this.code?.split('.')[0];
  }

  @Expose()
  get roleNames(): (string|undefined) {
    if(this.permissionRoles)
      return (this.permissionRoles?.map((permissionRoles) =>permissionRoles.role?.roleName ))?.join(', ');
    else
      return '';
  }
  

}
