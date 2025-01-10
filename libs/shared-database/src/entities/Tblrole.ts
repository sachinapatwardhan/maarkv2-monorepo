import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,

  PrimaryGeneratedColumn,
} from "typeorm";

import { Tbluserinformation } from "./Tbluserinformation";
import { MaxLength, MinLength } from "class-validator";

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

  // @OneToOne(() => Aclrecord, (aclrecord) => aclrecord.role)
  // aclrecord!: Aclrecord;

  @ManyToMany( () => Tbluserinformation, (tbluserinformation) => tbluserinformation.roles)
  @JoinTable({
    name: "tbluserinrole",
    joinColumns: [{ name: "roleId", referencedColumnName: "id" }],
    inverseJoinColumns: [{ name: "userId", referencedColumnName: "id" }],
    schema: "maarkdb",
  })
  users!: Tbluserinformation[];
  
}
