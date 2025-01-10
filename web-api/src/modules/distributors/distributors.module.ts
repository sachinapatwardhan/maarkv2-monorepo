import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tbldeviceagentretailer, Tbluserinformation, Tblvehicle, } from '@bugz-mono/shared-database';
import { DistributorsService } from './distributors.service';
import { DistributorsController } from './distributors.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tbluserinformation, Tblvehicle,Tbldeviceagentretailer ]),
    
    ],
  providers: [DistributorsService],
  controllers: [DistributorsController],
  exports: [DistributorsService],
})
export class DistributorsModule {}