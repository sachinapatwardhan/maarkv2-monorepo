import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";


@Index("FK_tblUserPermission_tblModuleMgmt", ["idModule"], {})
@Entity("tbluserpermission", { schema: "maarkdb" })
export class Tbluserpermission {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("int", { name: "idModule" })
  idModule!: number;

  @Column("varchar", { name: "RoleName", length: 250 })
  roleName?: string;

  @Column("tinyint", {
    name: "Added",
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  added?: boolean | null;

  @Column("tinyint", {
    name: "Modified",
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  modified?: boolean | null;

  @Column("tinyint", {
    name: "Deleted",
    nullable: true,
    width: 1,
    default: () => "'0'",
  })
  deleted?: boolean | null;

  @Column("tinyint", { name: "Show", nullable: true, width: 1 })
  show?: boolean | null;

}
