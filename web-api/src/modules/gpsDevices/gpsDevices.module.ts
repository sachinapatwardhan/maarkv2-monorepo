import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GpsDevicesService } from './gpsDevices.service';
import { GpsDevicesController } from './gpsDevices.controller';
import { Tblcountrymgmt, Tblgpsdevice, Tblsimdetails, Tbltelco, } from '@bugz-mono/shared-database';
import { SimDetailModule } from '../simDetail/simDetail.module';
import { CountryModule } from '../countries/countries.module';
import { AuditLogModule } from '../auditLog/auditLog.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tblgpsdevice, Tbltelco, Tblsimdetails,Tblcountrymgmt]),
    SimDetailModule,
    CountryModule,
    AuditLogModule,
    ],
  providers: [GpsDevicesService],
  controllers: [GpsDevicesController],
  exports: [GpsDevicesService],
})
export class GpsDevicesModule {}