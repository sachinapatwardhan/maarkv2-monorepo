/* eslint-disable @typescript-eslint/no-explicit-any */
import { Response } from 'express'
import { Tblgpsdevice, Tbltelco, } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, TelCompanyInfoDto, } from '@bugz-mono/shared-dtos';
import { Injectable,   Logger, NotFoundException, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { JoinCriteria, Pagination } from '@bugz-mono/shared-interfaces';
import { DuplicateValueException } from 'web-api/src/exceptions/duplicate-value.exception';


@Injectable()
export class TelCompanyService extends GenericQueryService<Tbltelco>{
  private readonly logger = new Logger(TelCompanyService.name);
  private alias='tbltelco';
  excelColumns = ['IMEI', 'SIMSerialnumber', 'SIMPhoneno', 'Version'];

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tbltelco) private readonly telCompanyRepository: Repository<Tbltelco>)  {
    super(telCompanyRepository);
  }
  async getData(){
    return await { message: 'Hello from TelCompany API' };
  }
  async getOne(dto:GetByIdDto): Promise<Tbltelco> {
    try {
      return await this.telCompanyRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :telCoId`, { telCoId: dto.id })
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string, joinsJson?: string): Promise<{result:any[], total:number}> {
    try {
      const queryBuilder = await this.telCompanyRepository.createQueryBuilder(this.alias)
      .orderBy(`${this.alias}.name`,"ASC");

      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);

      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:20};
      this.applyPagination(queryBuilder,pagination);

      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      this.applyJoins(queryBuilder, joins);
      const result= await queryBuilder.getMany();
      return {result, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getList(): Promise<{result:any[], total:number}> {
    try {
      const result = await this.telCompanyRepository.createQueryBuilder(this.alias)
        .orderBy(`${this.alias}.name`, 'ASC')
        .getMany();
      
      const listCompanies = result.map(entity => {
        return {  id: entity.id, name: entity.name }; 
      });

      return { result: listCompanies, total: listCompanies.length   }
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async createTelCompany(data: TelCompanyInfoDto): Promise<Tbltelco> {
    
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try { 
      const existingDevice = await queryRunner.manager.findOne(Tbltelco, { where: [{ name: data.name }] });
      if(existingDevice){
        throw new DuplicateValueException(`Tel. Company with name ${data.name} already exists.`);
      }
      const newCompany =  await queryRunner.manager.create(Tbltelco, data);
      const createdCompany= await queryRunner.manager.save(newCompany);
      await queryRunner.commitTransaction();
      this.logger.log('created device:', JSON.stringify(createdCompany));
      return createdCompany;
    } catch (error) {
      this.logger.error("createTelCompany=>",error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
  async updateTelCompany(data: TelCompanyInfoDto): Promise<Tbltelco> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try { 
      const company = await queryRunner.manager.findOne(Tbltelco, { where: { id :data.id }});
      if (!company) {
        throw new NotFoundException('Tel. Company not found');
      }
      company.name= data.name;
      company.apiKey=data.apiKey;
      company.type= data.type;
      company.subscriptionPackage= data.subscriptionPackage;
      company.subscriptionTitle = data.subscriptionTitle;
      await queryRunner.manager.save(company);
      await queryRunner.commitTransaction();
      return company;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("updateTelCompany=>",error);
      throw error;
    } finally {
      await queryRunner.release();
    }

  }

}



