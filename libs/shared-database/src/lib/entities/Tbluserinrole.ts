import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, PrimaryGeneratedColumn,} from "typeorm";
import { Tblrole } from "./Tblrole";
import { Tbluserinformation } from "./Tbluserinformation";

@Entity('tbluserinrole')
export class Tbluserinrole {
  
  @PrimaryColumn()
  userId?: number | null;

  @PrimaryColumn()
  roleId?: number | null;

  @ManyToOne(() => Tbluserinformation, (user) => user.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: Tbluserinformation;

  @ManyToOne(() => Tblrole, (role) => role.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roleId' })
  role?: Tblrole;

}
