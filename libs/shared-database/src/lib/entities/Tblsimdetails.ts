import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Tblgpsdevice } from "./Tblgpsdevice";
import { Tbltelco } from "./Tbltelco";
import { Expose } from "class-transformer";
import { Tblappinfo } from "./Tblappinfo";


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
  @Column("varchar", { name: "CreatedBy", nullable: true})
  createdBy?: string | null;

  @Column("datetime", { name: "ModifiedDate", nullable: true })
  modifiedDate?: Date | null;

  @Column("varchar", { name: "ModifiedBy", nullable: true })
  modifiedBy?: string | null;
 
  @Column("int", { name: "idTelCo", nullable: true })
  idTelCo?: number | null;
    
  @ManyToOne(() => Tbltelco, (tbltelco) => tbltelco.tblsimdetails)
  @JoinColumn([{ name: "idTelCo", referencedColumnName: "id"}])
  telCo?: Tbltelco;

  @Column("int", { name: "idApp", nullable: true })
  idApp?: number | null;

  @ManyToOne(() => Tblappinfo, (appInfo) => appInfo.sims)
  @JoinColumn([{ name: "idApp", referencedColumnName: "id"}])
  app?: Tblappinfo;

  @Column("datetime", { name: "SpoilDate", nullable: true })
  spoilDate?: Date | null;

  @Column("varchar", { name: "Status", nullable: true, length: 45 })
  status?: string | null;

  @Column("datetime", { name: "StartDate", nullable: true })
  startDate?: Date | null;

  @Column("varchar", { name: "SimAccount", nullable: true, length: 45 })
  simAccount?: string | null;

  @OneToOne(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.simDetail)
  gpsdevice?: Tblgpsdevice;


  @Expose()
  get statusColor(): string {
    switch(this.status){
      case 'Terminate' :
      case 'Spoil' :
        return 'grid-icon-delete'; break;
      case 'Unassigned':
        return 'unassigned-color'; break;
      default: 
        return 'gray-icon';
    }
  }
  
}


