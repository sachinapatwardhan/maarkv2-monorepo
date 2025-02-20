import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { Tbluserinformation, Tbluserinrole } from '@bugz-mono/shared-database';
import { MailModule } from '../mailerModule/mail.module';
import { GpsDeleteCashModule } from '../gpsDeleteCash/gpsDeleteCash.module';
import { AuditLogModule } from '../auditLog/auditLog.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tbluserinformation, Tbluserinrole]),
    MailModule,
    GpsDeleteCashModule,
    AuditLogModule,
    ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}