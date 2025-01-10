/* eslint-disable @typescript-eslint/no-explicit-any */

import { Tblcountrymgmt, Tblgpsdevice, Tblsimdetails, Tbluserinformation, Tblvehicle, } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, } from '@bugz-mono/shared-dtos';
import { Injectable,  Logger, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';


@Injectable()
export class DistributorsService extends GenericQueryService<Tbluserinformation>{
  private readonly logger = new Logger(DistributorsService.name);
  private alias='Tbluserinformation';
  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tbluserinformation) private readonly distributorsRepository: Repository<Tbluserinformation>,
    )  {
    super(distributorsRepository);
    
  }
  async getData(){
    return await { message: 'Hello from Distributors API' };
  }
  async getOne(dto:GetByIdDto): Promise<Tblvehicle> {
    try {
      return await this.distributorsRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :distributorId`, { distributorId: dto.id })
      .innerJoinAndSelect(`${this.alias}.distributorDevices`, "distributorDevices")
      .innerJoinAndSelect(`${this.alias}.roles`, "roles")
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }

  async getAll(filtersJson?: string,paginationJson?: string): Promise<{distributors:any[], total:number}> {
    try {
      const start = Date.now();
      const queryBuilder = await this.distributorsRepository.createQueryBuilder(this.alias)
      .andWhere(`roles.id= :roleId`, { roleId: 16 });
      
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      await queryBuilder
      .innerJoinAndSelect(`${this.alias}.distributorDevices`, "distributorDevices")
      .innerJoinAndSelect(`${this.alias}.roles`, "roles");
      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:10};
      this.applyPagination(queryBuilder,pagination);
      const distributors= await queryBuilder.getMany();
      const duration = Date.now() - start;
      console.log(`[MySQL Query] Fetch Distributors - Time: ${duration}ms`);
      // const vehicles = await this.distributorsRepository.find({
      //   where: { id: In(result.map((entity) => entity.id)) },
      //   relations: ['vehicles','vehicles.vehicleType','roles'],
      // });

      return {distributors, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getAllForSelection(): Promise<{distributors:any[], total:number}> {
    try {
      const start = Date.now();
      const queryBuilder = await this.distributorsRepository.createQueryBuilder(this.alias)
      .andWhere(`roles.id= :roleId`, { roleId: 16 })
      .innerJoinAndSelect(`${this.alias}.roles`, "roles");;
      const total = await queryBuilder.getCount(); 
      const distributors= await queryBuilder.getMany();
      const duration = Date.now() - start;
      console.log(`[MySQL Query] Fetch Distributors - Time: ${duration}ms`);
      return {distributors, total }
      
    } catch (error) {
      this.logger.error('getAllForSelection=>', error);
    }
  }
}



