import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tblcountrymgmt, Tblgpsdevice, Tblsimdetails, Tbltelco, Tblvehicle, Tblvehicletype, } from '@bugz-mono/shared-database';
import { SimDetailModule } from '../simDetail/simDetail.module';
import { CountryModule } from '../countries/countries.module';
import { VehiclesService } from './vehicles.service';
import { VehiclesController } from './vehicles.controller';
import { AuditLogModule } from '../auditLog/auditLog.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tblvehicle, Tblvehicletype, Tblgpsdevice, Tbltelco, Tblsimdetails,Tblcountrymgmt]),
    SimDetailModule,
    CountryModule,
    AuditLogModule,
    ],
  providers: [VehiclesService],
  controllers: [VehiclesController],
  exports: [VehiclesService],
})
export class VehiclesModule {}