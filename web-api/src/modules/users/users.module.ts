import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { Tbluserinformation } from '@bugz-mono/shared-database';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tbluserinformation]),
    ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}