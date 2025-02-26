import { Column, Entity, Index, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Tblgpsdevice } from "./Tblgpsdevice";
import { Tbltelco } from "./Tbltelco";
import { Expose } from "class-transformer";


@Index("SerialNum_UNIQUE", ["serialNum"], { unique: true })
@Index("SIMUNIQUE", ["serialNum", "phoneNum"], { unique: true })
@Entity("tblsimdetails", { schema: "maarkdb" })
export class Tblsimdetails {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id?: number;

  @Column("varchar", { name: "SerialNum", nullable: true, unique: true, length: 45, })
  serialNum?: string | null;

  @Column("varchar", { name: "PhoneNum", length: 45 })
  phoneNum?: string;

  @Column("datetime", { name: "CreatedDate", nullable: true })
  createdDate?: Date | null;
 
  @Column("int", { name: "idTelCo", nullable: true })
  idTelCo?: number | null;
    
  @ManyToOne(() => Tbltelco, (tbltelco) => tbltelco.tblsimdetails)
  @JoinColumn([{ name: "idTelCo", referencedColumnName: "id"}])
  telCo?: Tbltelco;

  @Column("int", { name: "idApp", nullable: true })
  idApp?: number | null;

  @Column("datetime", { name: "SpoilDate", nullable: true })
  spoilDate?: Date | null;

  @Column("varchar", { name: "Status", nullable: true, length: 45 })
  status?: string | null;

  @Column("datetime", { name: "StartDate", nullable: true })
  startDate?: Date | null;

  @Column("varchar", { name: "SimAccount", nullable: true, length: 45 })
  simAccount?: string | null;

  @OneToOne(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.simDetail)
  tblgpsdevice?: Tblgpsdevice;



  @Expose()
  get statusColor(): string {
    if (this.status === 'Terminate' || this.status === 'Spoil') {
      return 'grid-icon-delete';
    } else if (!this.status) {  // Checks for null, undefined, or empty string
        return 'grid-icon-edit';
    } else {
        return 'gray-icon'; // Any other status
    }
  }
  
}


