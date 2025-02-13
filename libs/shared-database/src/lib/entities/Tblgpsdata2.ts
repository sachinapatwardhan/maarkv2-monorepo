import { Expose } from 'class-transformer';
import { Entity, PrimaryColumn, Column, Index, PrimaryGeneratedColumn, VirtualColumn, ManyToOne, JoinColumn, } from 'typeorm';
import { Tblgpsdevice } from './Tblgpsdevice';
  
  @Entity('tblgpsdata2')
  @Index('Date', ['date'])
  @Index('Positioning', ['gpsPositioning'])
  export class TblGpsData2 {
    @PrimaryGeneratedColumn('increment', { type: 'bigint' })
    id?: number;
  
    @PrimaryColumn({ type: 'varchar', length: 100 })
    deviceId?: string;

    // @ManyToOne(() => Tblgpsdevice, (tblgpsdevice) => tblgpsdevice.gpsData)
    // @JoinColumn([{ name: "deviceId", referencedColumnName: "deviceId" }])
    // device?: Tblgpsdevice;

   
    @Column({ type: 'datetime' })
    datetime?: Date;
  
    @Column({ type: 'varchar', length: 20 })
    latitude?: string;
  
    @Column({ type: 'varchar', length: 20 })
    longitude?: string;
  
    @Column({ type: 'char', length: 1 })
    gpsPositioning?: string;
  
    @Column({ type: 'varchar', length: 8 })
    speed?: string;
  
    @Column({ type: 'varchar', length: 6 })
    direction?: string;
  
    @Column({ type: 'varchar', length: 8 })
    status?: string;
  
    @Column({ type: 'tinyint', default: 0 })
    isRelayToStopTheCar?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isSirenSound?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isUserDefined?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isLockTheDoor?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isUnlockTheDoor?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isSOS?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isWiringForAntiTamper?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isDoor?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isEngine?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isOriginalSirenTriggeringStatus?: boolean;
  
    @Column({ type: 'datetime', nullable: true })
    createdDate?: Date;
  
    @Column({ type: 'decimal', precision: 16, scale: 2, nullable: true })
    hdop?: number;
  
    @Column({ type: 'decimal', precision: 16, scale: 2, nullable: true })
    altitude?: number;
  
    @Column({ type: 'varchar', length: 10, nullable: true })
    ad1?: string;
  
    @Column({ type: 'varchar', length: 10, nullable: true })
    ad2?: string;
  
    @Column({ type: 'int', nullable: true })
    odoMeter?: number;
  
    @Column({ type: 'bigint', nullable: true })
    date?: string;
  
    @Column({ type: 'tinyint', default: 0 })
    isPatchEngine?: boolean;
  
    @Column({ type: 'tinyint', default: 0 })
    isOverSpeed?: boolean;
  
    @Column({ type: 'int', default: 0 })
    vehicleStatus?: number;

    @Expose()
    get CompassDirection(): string {
      if(!this.direction) {
        return '';
      }
      const direction = parseFloat(this.direction);
      if (direction >= 337.5 || direction < 22.5) return 'North';
      if (direction >= 22.5 && direction < 67.5) return 'North-East';
      if (direction >= 67.5 && direction < 112.5) return 'East';
      if (direction >= 112.5 && direction < 157.5) return 'South-East';
      if (direction >= 157.5 && direction < 202.5) return 'South';
      if (direction >= 202.5 && direction < 247.5) return 'South-West';
      if (direction >= 247.5 && direction < 292.5) return 'West';
      if (direction >= 292.5 && direction < 337.5) return 'North-West';
      return 'Unknown';
    }
    
    @Expose()
    get SpeedIcon(): string {
      if(!this.speed) {
        return '';
      }
      const speed = parseFloat(this.speed);
      if (speed <= 10) return 'directions_walk'; 
      if (speed <= 20) return 'pedal_bike'; 
      if (speed <= 40) return 'two_wheeler'; 
      if (speed <= 60) return 'directions_car';
      if (speed <= 120) return 'rocket_launch';
      return 'warning'; // For overspeeding
    }

    @Expose()
    get SpeedIconColor(): string {
      if(!this.speed) {
        return '';
      }
      const speed = parseFloat(this.speed);
      if (speed <= 10) return 'gray';
      if (speed <= 20) return 'blue';
      if (speed <= 60) return 'green';
      if (speed <= 120) return 'orange';
      return 'red'; // Overspeed warning
    }

      
    

    
  }
  