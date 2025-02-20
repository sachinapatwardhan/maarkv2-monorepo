/* eslint-disable @typescript-eslint/no-explicit-any */

import { TblAuditLog, } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger,  } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';

@Injectable()
export class AuditLogService extends GenericQueryService<TblAuditLog>{
  private readonly logger = new Logger(AuditLogService.name);
  private alias='tblauditlog';
  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(TblAuditLog) private readonly auditLogRepository: Repository<TblAuditLog>,
    )  {
    super(auditLogRepository);
  }
  async getData(){
    return await { message: 'Hello from GpsDeleteCash API' };
  }
  async getOne(dto:GetByIdDto): Promise<TblAuditLog> {
    try {
      return await this.auditLogRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :vehicleId`, { vehicleId: dto.id })
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = await this.auditLogRepository.createQueryBuilder(this.alias);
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
  async create(data: TblAuditLog, queryRunner?: QueryRunner): Promise<SingleResponseDto<any>> {
    const runner = queryRunner || this.dataSource.createQueryRunner();
    let ownTransaction = false;
    if (!queryRunner) {
      await runner.connect();
      await runner.startTransaction();
      ownTransaction = true;
    }
    try { 
      const newRecord = runner.manager.create(TblAuditLog, data);
      const savedRecord = await runner.manager.save(TblAuditLog, newRecord);
      if (ownTransaction) await runner.commitTransaction();
      return { success:true, message: 'created audit log.', data:{ result:savedRecord} };
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      return { success:false, message: 'create audit log failed.', error: error};
    } finally {
      if (ownTransaction) await runner.release();
    }
  }

  
}



