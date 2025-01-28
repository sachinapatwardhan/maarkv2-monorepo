import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GpsDataService } from './gpsData.service';
import { GpsDataController } from './gpsData.controller';
import { TblGpsData2} from '@bugz-mono/shared-database';


@Module({
  imports: [
    TypeOrmModule.forFeature([TblGpsData2]),
    ],
  providers: [GpsDataService],
  controllers: [GpsDataController],
  exports: [GpsDataService],
})
export class GpsDataModule {}