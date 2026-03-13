import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Tblappinfo,
  Tbldeviceagentretailer,
  Tblgpsdevice,
  Tblrole,
  Tbluserinformation,
  Tbluserinrole,
} from '@bugz-mono/shared-database';
import { DeviceAssignmentsController } from './device-assignments.controller';
import { DeviceAssignmentsService } from './device-assignments.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Tblappinfo,
      Tbldeviceagentretailer,
      Tblgpsdevice,
      Tblrole,
      Tbluserinformation,
      Tbluserinrole,
    ]),
  ],
  providers: [DeviceAssignmentsService],
  controllers: [DeviceAssignmentsController],
  exports: [DeviceAssignmentsService],
})
export class DeviceAssignmentsModule {}
