import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";


@Entity("tblpermission", { schema: "maarkdb" })
export class Tblpermission {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("varchar", { name: "code", unique: true, length: 255 })
  code?: string;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description?: string | null;
}
