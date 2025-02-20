/* eslint-disable @typescript-eslint/no-explicit-any */

import { TblGpsDeleteCash,  } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger,  } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { DuplicateValueException } from '../../exceptions/duplicate-value.exception';

@Injectable()
export class GpsDeleteCashService extends GenericQueryService<TblGpsDeleteCash>{
  private readonly logger = new Logger(GpsDeleteCashService.name);
  private alias='tblgpsdeletecash';
  
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(TblGpsDeleteCash) private readonly deleteCashRepository: Repository<TblGpsDeleteCash>,
    )  {
    super(deleteCashRepository);
  }
  async getData(){
    return await { message: 'Hello from GpsDeleteCash API' };
  }
  async getOne(dto:GetByIdDto): Promise<TblGpsDeleteCash> {
    try {
      return await this.deleteCashRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :vehicleId`, { vehicleId: dto.id })
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = await this.deleteCashRepository.createQueryBuilder(this.alias);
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


  async create(data: TblGpsDeleteCash, queryRunner?: QueryRunner): Promise<SingleResponseDto<any>> {
    const runner = queryRunner || this.dataSource.createQueryRunner();
    let ownTransaction = false;
    if (!queryRunner) {
      await runner.connect();
      await runner.startTransaction();
      ownTransaction = true;
    }
    try { 
      const existingRecord = await runner.manager.findOne(TblGpsDeleteCash, {
        where: {
          idUser: data.idUser,
          Status: data.Status,
          RequestType: data.RequestType
        }
      });
      if(existingRecord){
        throw new DuplicateValueException(`You have already requested. It is under process. Please wait, you will be notified via email.`);
      }
      const newRecord = runner.manager.create(TblGpsDeleteCash, data);
      const savedRecord = await runner.manager.save(TblGpsDeleteCash, newRecord);
      if (ownTransaction) await runner.commitTransaction();
      return { success:true, message: 'created Delete cash.', data:{ result:savedRecord} };
    } catch (error) {
      if (ownTransaction) await runner.rollbackTransaction();
      return { success:false, message: 'create Delete cash failed.', error: error};
    } finally {
      if (ownTransaction) await runner.release();
    }
  }

  
}



