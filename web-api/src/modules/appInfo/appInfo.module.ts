import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tblappinfo, } from '@bugz-mono/shared-database';
import { AppInfoService } from './appInfo.service';
import { AppInfoController } from './appInfo.controller';
import { MulterModule } from '@nestjs/platform-express';


@Module({
  imports: [
    TypeOrmModule.forFeature([Tblappinfo]),
    // MulterModule.register({
    //   dest: './MediaUploads/FileUpload', 
    // }),
    ],
  providers: [AppInfoService],
  controllers: [AppInfoController],
  exports: [AppInfoService],
})
export class AppInfoModule {}

