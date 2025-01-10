import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { Tblrole, SharedDatabaseModule,} from '@bugz-mono/shared-database';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tblrole]),
    SharedDatabaseModule,
    ],
  providers: [RolesService],
  controllers: [RolesController],
  exports: [RolesService],
})
export class RolesModule {}