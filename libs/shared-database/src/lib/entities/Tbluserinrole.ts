import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, PrimaryGeneratedColumn,} from "typeorm";
import { Tblrole } from "./Tblrole";
import { Tbluserinformation } from "./Tbluserinformation";

@Entity('tbluserinrole')
export class Tbluserinrole {
  
  // @Column({ type: 'int', nullable: true })
  @PrimaryColumn()
  userId?: number | null;

  // @Column({ type: 'int', nullable: true })
  @PrimaryColumn()
  roleId?: number | null;

  @ManyToOne(() => Tbluserinformation, (user) => user.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: Tbluserinformation;

  @ManyToOne(() => Tblrole, (role) => role.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roleId' })
  role?: Tblrole;

}
