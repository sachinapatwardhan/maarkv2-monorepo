import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  TblEmailSettingSys,
  Tblgpsdevice,
  Tbllicencemanager,
  Tblsimdetails,
  Tblvehicle,
} from '@bugz-mono/shared-database';
import { BillingsService } from './billings.service';
import { BillingsController } from './billings.controller';
import { EmailTemplateModule } from '../emailTemplate/emailTemplate.module';
import { AuditLogModule } from '../auditLog/auditLog.module';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      Tbllicencemanager,
      Tblgpsdevice,
      Tblsimdetails,
      Tblvehicle,
      TblEmailSettingSys,
    ]),
    EmailTemplateModule,
    AuditLogModule,
    ],
  providers: [BillingsService],
  controllers: [BillingsController],
  exports: [BillingsService],
})
export class BillingsModule {}

