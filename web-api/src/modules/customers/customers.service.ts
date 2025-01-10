/* eslint-disable @typescript-eslint/no-explicit-any */

import { Tblcountrymgmt, Tblgpsdevice, Tblsimdetails, Tbluserinformation, Tblvehicle, } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, } from '@bugz-mono/shared-dtos';
import { Injectable,  Logger, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';


@Injectable()
export class CustomersService extends GenericQueryService<Tbluserinformation>{
  private readonly logger = new Logger(CustomersService.name);
  private alias='Tbluserinformation';
  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tbluserinformation) private readonly customerRepository: Repository<Tbluserinformation>,
    )  {
    super(customerRepository);
    
  }
  async getData(){
    return await { message: 'Hello from Customer API' };
  }
  async getOne(dto:GetByIdDto): Promise<Tbluserinformation> {
    try {
      return await this.customerRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :customerId`, { customerId: dto.id })
      .innerJoinAndSelect(`${this.alias}.vehicles`, "vehicles")
      .innerJoinAndSelect(`${this.alias}.roles`, "roles")
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string): Promise<{result:any[], total:number}> {
    try {
      const start = Date.now();
      const queryBuilder = await this.customerRepository.createQueryBuilder(this.alias);
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      await queryBuilder
      .innerJoinAndSelect(`${this.alias}.vehicles`, "vehicles")
      .innerJoinAndSelect(`${this.alias}.roles`, "roles")

      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:10};
      this.applyPagination(queryBuilder,pagination);
      const result= await queryBuilder.getMany();
      const duration = Date.now() - start;
      console.log(`[MySQL Query] Fetch Users - Time: ${duration}ms`);

      const customers = await this.customerRepository.find({
        where: { id: In(result.map((entity) => entity.id)) },
        relations: ['vehicles','vehicles.vehicleType','roles'],
      });

      return {result:customers, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

}



