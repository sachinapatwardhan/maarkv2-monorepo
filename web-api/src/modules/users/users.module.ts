import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { Tbluserinformation, Tbluserinrole } from '@bugz-mono/shared-database';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tbluserinformation, Tbluserinrole]),
    ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}