import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tblappinfo, Tblrole, Tbluserinformation, Tblvehicle, } from '@bugz-mono/shared-database';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tblappinfo,Tblrole, Tbluserinformation, Tblvehicle, ]),
    
    ],
  providers: [CustomersService],
  controllers: [CustomersController],
  exports: [CustomersService],
})
export class CustomersModule {}