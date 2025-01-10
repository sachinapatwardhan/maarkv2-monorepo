
import { Tblcountrymgmt, } from '@bugz-mono/shared-database';
import { GetByIdDto, MultiResponseDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';


@Injectable()
export class CountriesService extends GenericQueryService<Tblcountrymgmt>{
  private readonly logger = new Logger(CountriesService.name);
  private alias='Tblcountrymgmt';

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblcountrymgmt) readonly countryRepository: Repository<Tblcountrymgmt>,)  {
    super(dataSource.getRepository(Tblcountrymgmt));
  }

  async getData(){
    return await { message: 'Hello Users API' };
  }

  async getOne(dto:GetByIdDto): Promise<Tblcountrymgmt> {
      this.logger.log('countryId:', dto.id);
      return await this.countryRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :countryId`, { countryId: dto.id })
      .getOne();  
      // return await this.countryRepository.findOne({ where:{ id: countryId}});
  }

  async getAll() : Promise<MultiResponseDto<{id:number,name:string}>> {
    try {
      const [result,count] = await this.countryRepository.findAndCount();
      const countries = result.map((country) => ({
        id: country.id,
        name: country.country,
      }));
      return {
        success: true,
        message: 'Countries found.',
        data: {
          result: countries,
          resultCount: count,
        },
      };   
    } catch (err) {
      this.logger.error(`Error fetching Countries: ${err}`);
      return {
        success: false,
        message: `Countries not found. ${err}`,
      };
    } 
  }



  
}
 