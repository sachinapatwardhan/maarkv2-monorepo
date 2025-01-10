import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tblgpsdevice, Tbllicencemanager, Tblsimdetails, Tblvehicle,  } from '@bugz-mono/shared-database';
import { BillingsService } from './billings.service';
import { BillingsController } from './billings.controller';


@Module({
  imports: [
    TypeOrmModule.forFeature([Tbllicencemanager, Tblgpsdevice, Tblsimdetails,Tblvehicle]),
    ],
  providers: [BillingsService],
  controllers: [BillingsController],
  exports: [BillingsService],
})
export class BillingsModule {}

