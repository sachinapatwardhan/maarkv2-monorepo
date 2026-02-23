import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Tblappinfo,
  Tblorderservice,
  Tblorderservicestatus,
  Tblrole,
  Tbluserinformation,
} from '@bugz-mono/shared-database';
import { OrderServiceService } from './orderService.service';
import { OrderServiceController } from './orderService.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Tblorderservice,
      Tblorderservicestatus,
      Tbluserinformation,
      Tblrole,
      Tblappinfo,
    ]),
  ],
  providers: [OrderServiceService],
  controllers: [OrderServiceController],
  exports: [OrderServiceService],
})
export class OrderServiceModule {}
