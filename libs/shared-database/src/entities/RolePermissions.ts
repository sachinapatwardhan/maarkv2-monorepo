import { Column, Entity, Index } from "typeorm";

@Index("IDX_17022daf3f885f7d35423e9971", ["permissionId"], {})
@Index("IDX_178199805b901ccd220ab7740e", ["roleId"], {})
@Entity("role_permissions", { schema: "maarkdb" })
export class RolePermissions {
  @Column("int", { primary: true, name: "role_id" })
  roleId?: number;

  @Column("int", { primary: true, name: "permission_id" })
  permissionId?: number;
}
