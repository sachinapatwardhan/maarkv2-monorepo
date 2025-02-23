import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedDatabaseModule, TblVehicleGroup,} from '@bugz-mono/shared-database';
import { VehicleGroupsController } from './vehicleGroups.controller';
import { VehicleGroupsService } from './vehicleGroups.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TblVehicleGroup]),
    SharedDatabaseModule,
    ],
  providers: [VehicleGroupsService],
  controllers: [VehicleGroupsController],
  exports: [VehicleGroupsService],
})
export class VehicleGroupsModule {}