import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  Tblalarm,
  Tblappinfo,
  TblAuditLog,
  Tblbillingaddress,
  Tblcountrymgmt,
  Tblcountrystatemgmt,
  Tbldeviceagentretailer,
  TblEmailSettingSys,
  TblEmailTemplate,
  TblGpsData2,
  TblGpsDeleteCash,
  Tblgpsdevice,
  Tbllicencemanager,
  Tblorderservice,
  Tblorderserviceitem,
  Tblorderservicestatus,
  Tblorderstatus,
  Tblpermission,
  Tblrole,
  Tblrolepermission,
  Tblsimdetails,
  Tbltelco,
  Tbluserinformation,
  Tblvehicle,
  TblVehicleGroup,
  Tblvehicletype,
} from './entities';
import { Tbluserinrole } from './entities/Tbluserinrole';
import { Tblsimreplace } from './entities/Tblsimreplace';
import { TblOrder } from './entities/Tblorder';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('TYPEORM_HOST'),
        port: configService.get<number>('TYPEORM_PORT'),
        username: configService.get<string>('TYPEORM_USERNAME'),
        password: configService.get<string>('TYPEORM_PASSWORD'),
        database: configService.get<string>('TYPEORM_DATABASE'),
        // Treat DATETIME values as UTC (DB stores `CreatedOnUtc`).
        timezone: 'Z',
        synchronize: false, // Database-first: Use migrations or update entity classes manually
        // entities: [__dirname + '/entities/*.ts'],
        entities: [
          Tblalarm,
          Tblappinfo,
          TblAuditLog,
          Tblcountrymgmt,
          Tbldeviceagentretailer,
          Tblgpsdevice,
          Tbllicencemanager,
          Tblpermission,
          Tblrole,
          Tblrolepermission,
          Tblsimdetails,
          Tblsimreplace,
          Tbltelco,
          Tbluserinformation,
          Tbluserinrole,
          Tblvehicle,
          Tblvehicletype,
          TblVehicleGroup,
          TblGpsData2,
          TblEmailTemplate,
          TblEmailSettingSys,
          TblGpsDeleteCash,
          TblAuditLog,
          TblOrder,
          Tblorderstatus,
          Tblorderservice,
          Tblorderserviceitem,
          Tblorderservicestatus,
          Tblbillingaddress,
          Tblcountrymgmt,
          Tblcountrystatemgmt,
        ],
        // autoLoadEntities: true,
        // 'query',
        logging: ['error'],
        logger: 'advanced-console', // Use console for detailed logging
      }),
    }),
  ],
})
export class TypeOrmConfigModule {}
