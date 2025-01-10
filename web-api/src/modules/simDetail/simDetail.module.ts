import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tblcountrymgmt, Tblgpsdevice, Tblsimdetails, Tbltelco, } from '@bugz-mono/shared-database';
import { SimDetailService } from './simDetail.service';
import { SimDetailController } from './simDetail.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tblsimdetails,Tblcountrymgmt,Tbltelco,Tblgpsdevice]),
    ],
  providers: [SimDetailService],
  controllers: [SimDetailController],
  exports: [SimDetailService],
})
export class SimDetailModule {}