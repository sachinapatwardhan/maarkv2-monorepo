import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tbltelco,} from '@bugz-mono/shared-database';
import { TelCompanyService } from './telCompany.service';
import { TelCompanyController } from './telCompany.controller';
import { FlexiroamService } from './flexiroam.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [
    HttpModule,
    TypeOrmModule.forFeature([Tbltelco]),
    ],
  providers: [
    TelCompanyService,
    FlexiroamService
  ],
  controllers: [TelCompanyController],
  exports: [TelCompanyService],
})
export class TelCompanyModule {
  
}