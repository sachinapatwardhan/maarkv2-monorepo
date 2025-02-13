import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tbldeviceagentretailer, Tblgpsdevice, } from '@bugz-mono/shared-database';
import { AssignService } from './assign.service';
import { AssignController } from './assign.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tblgpsdevice,Tbldeviceagentretailer]),
    ],
  providers: [AssignService],
  controllers: [AssignController],
  exports: [AssignService],
})
export class AssignModule {}

