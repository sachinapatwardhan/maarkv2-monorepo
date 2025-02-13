/* eslint-disable @typescript-eslint/no-explicit-any */

import { Tblgpsdevice, Tblsimdetails } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, UpdateSimDetailDto,} from '@bugz-mono/shared-dtos';
import { Injectable, Logger, NotFoundException, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';

@Injectable()
export class SimDetailService extends GenericQueryService<Tblsimdetails>{
  private readonly logger = new Logger(SimDetailService.name);
  private alias="tblsimdetails";

  constructor(private readonly dataSource: DataSource,
    @InjectRepository(Tblsimdetails) readonly simDetailRepository: Repository<Tblsimdetails>,)  {
    super(simDetailRepository);
  }
  
  async getData(){
    return await { message: 'Hello from Sim Detail API' };
  }

  async getOne(dto:GetByIdDto): Promise<Tblsimdetails> {
    return await this.simDetailRepository
      .createQueryBuilder(this.alias)
      .where(`${this.alias}.id = :simId`, { simId: dto.id })
      .leftJoinAndSelect(`${this.alias}.telCompany`, "telCompany")
      .getOne();
  }

  async getAll(filtersJson?: string,paginationJson?: string): Promise<{result?:any[], total:number}> {
      try {
        const queryBuilder = await this.simDetailRepository.createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.telCompany`, "telCompany");;
        const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
        this.applyFilters(queryBuilder,this.alias,filters);
        const total = await queryBuilder.getCount(); 
        const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:10};
        this.applyPagination(queryBuilder,pagination);
        const result= await queryBuilder.getMany();
        return {result, total }
      } catch (error) {
        this.logger.error('getAll=>', error);
      }
  }
  
  async getList(filtersJson?: string,): Promise<{result:any[], total:number}> {
    try {

      const queryBuilder = await this.simDetailRepository.createQueryBuilder(this.alias)
        .leftJoinAndSelect(`${this.alias}.telCompany`, "telCompany");

      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();
      return {result, total}  
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

  async updateSimDetail(id: number, updateDto: UpdateSimDetailDto): Promise<Tblsimdetails> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const simDetail = await queryRunner.manager.findOne(Tblsimdetails, { where: { id } });
      if (!simDetail) {
        throw new NotFoundException(`SimDetail with ID ${id} not found.`);
      }
      this.logger.log('sim details',JSON.stringify(simDetail));
      Object.assign(simDetail, updateDto);
      const updatedSimDetail = await queryRunner.manager.save(simDetail);
      await queryRunner.commitTransaction();
      this.logger.log('updated details',JSON.stringify(updatedSimDetail));
      return updatedSimDetail;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("updateSimDetail=>",error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  

}
