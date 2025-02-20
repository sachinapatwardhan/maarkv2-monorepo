import { TblAuditLog, } from '@bugz-mono/shared-database';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogService } from './auditLog.service';
import { AuditLogController } from './auditLog.controller';


@Module({
  imports: [
    TypeOrmModule.forFeature([TblAuditLog]),
    ],
  providers: [AuditLogService],
  controllers: [AuditLogController],
  exports: [AuditLogService],
})
export class AuditLogModule {}