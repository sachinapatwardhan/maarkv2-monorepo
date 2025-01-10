
import { Tbltelco } from '@bugz-mono/shared-database';
import { GetByIdDto, MultiResponseDto, SingleResponseDto, TelCompanyInfoDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class TelCompanyService extends GenericQueryService<Tbltelco>{
  private readonly logger = new Logger(TelCompanyService.name);
  telCompanyRepository: Repository<Tbltelco>;

  constructor(private readonly dataSource: DataSource)  {
    super(dataSource.getRepository(Tbltelco));
    this.telCompanyRepository= dataSource.getRepository(Tbltelco);
  }

  async getData(){
    return await { message: 'Hello Users API' };
  }

  async getOne(dto:GetByIdDto): Promise<SingleResponseDto<TelCompanyInfoDto>> {
    try {
      const entity = await this.telCompanyRepository.findOne({ where:{ id: dto.id }});
      if (!entity) {
        return {
          success: false,
          message: 'Tel. Company not found.',
        };
      }
      return {
        success: true,
        message: 'Tel. Company found.',
        data: {
          result: { id: entity.id, name: entity.name},
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Tel. Company. ${error}`,
      };  
    }
  }

  async getAll() : Promise<MultiResponseDto<TelCompanyInfoDto>> {
    try {
      const [result,count] = await this.telCompanyRepository.findAndCount();
      const companies = result.map((company) => ({
        id: company.id,
        name: company.name,
      }));
      return {
        success: true,
        message: 'Tel. Companies found.',
        data: {
          result: companies,
          resultCount: count,
        },
      };   
    } catch (error) {
      this.logger.error(`Error fetching companies: ${error}`);
      return {
        success: false,
        message: `Tel. Companies not found. ${error}`,
      };
    } 
  }



  
}
 