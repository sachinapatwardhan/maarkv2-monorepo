import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tbltelco,} from '@bugz-mono/shared-database';
import { TelCompanyService } from './telCompany.service';
import { TelCompanyController } from './telCompany.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tbltelco]),
    ],
  providers: [TelCompanyService],
  controllers: [TelCompanyController],
  exports: [TelCompanyService],
})
export class TelCompanyModule {
  
}