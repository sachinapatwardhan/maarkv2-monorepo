import { TblGpsDeleteCash } from '@bugz-mono/shared-database';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GpsDeleteCashService } from './gpsDeleteCash.service';
import { GpsDeleteCashController } from './gpsDeleteCash.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([TblGpsDeleteCash]),
    ],
  providers: [GpsDeleteCashService],
  controllers: [GpsDeleteCashController],
  exports: [GpsDeleteCashService],
})
export class GpsDeleteCashModule {}