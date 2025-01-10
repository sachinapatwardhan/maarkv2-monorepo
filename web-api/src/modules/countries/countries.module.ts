import { Tblcountrymgmt } from '@bugz-mono/shared-database';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CountriesService } from './countries.service';
import { CountriesController } from './countries.controller';


@Module({
  imports: [
    TypeOrmModule.forFeature([Tblcountrymgmt]),
    ],
  providers: [CountriesService],
  controllers: [CountriesController],
  exports: [CountriesService],
})
export class CountryModule {
  
}