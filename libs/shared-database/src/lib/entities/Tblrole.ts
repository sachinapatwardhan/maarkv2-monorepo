import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,

  OneToMany,

  PrimaryGeneratedColumn,
} from "typeorm";

import { Tbluserinformation } from "./Tbluserinformation";
import { MaxLength, MinLength } from "class-validator";
import { Tblpermission } from "./Tblpermission";
import { Tbluserinrole } from "./Tbluserinrole";
import { Tblrolepermission } from "./Tblrolepermission";
import { Expose } from "class-transformer";


@Entity("tblrole", { schema: "maarkdb" })
export class Tblrole {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column({ name: 'description',unique: true, nullable: false })
  @MinLength(4, { message: 'Name must be at least 4 characters long' })
  @MaxLength(100, { message: 'Name must be no more than 100 characters long' })
  Description?: string;

  @Column("longtext", { name: "Country", nullable: true })
  country?: string;

  @Column("varchar", { name: "RoleName", length: 255 })
  roleName?: string;


  @Column("tinyint", { name: "IsDeleted", nullable: true,  width: 1,   default: () => "'0'", })
  isDeleted?: boolean | null;


  @OneToMany(() => Tbluserinrole, (userRole) => userRole.role)
  roleUsers?: Tbluserinrole[];

  @OneToMany(() => Tblrolepermission, (rolePermission) => rolePermission.role)
  rolePermissions?: Tblrolepermission[];
  
 @Expose()
  get permissionCodes(): (string|undefined)[] {
    return this.rolePermissions?.map((rolePermissions) =>rolePermissions?.permission?.code ) || [];
  }


}
