/* eslint-disable @typescript-eslint/no-explicit-any */

import { Tblalarm, Tbluserinformation,  } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, } from '@bugz-mono/shared-dtos';
import { Injectable,  Logger, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination, SortCriteria } from '@bugz-mono/shared-interfaces';
import * as XLSX from 'xlsx';
import { join } from 'path';

@Injectable()
export class AlarmsService extends GenericQueryService<Tblalarm>{
  private readonly logger = new Logger(AlarmsService.name);
  private alias='tblalarm';
  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblalarm) private readonly alarmRepository: Repository<Tblalarm>,
    )  {
    super(alarmRepository);
    
  }
  async getData(){
    return await { message: 'Hello from Customer API' };
  }
  async getOne(dto:GetByIdDto): Promise<Tblalarm> {
    try {
      return await this.alarmRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :alarmId`, { alarmId: dto.id })
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string,sortJson?: string, ): Promise<{result:any[], total:number}> {
    try {
      const start = Date.now();
      const queryBuilder = await this.alarmRepository.createQueryBuilder(this.alias)
      .leftJoinAndSelect(`${this.alias}.device`, "device")
      .leftJoinAndSelect(`device.app`, "app");
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const total = await queryBuilder.getCount(); 
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:10};
      this.applyPagination(queryBuilder,pagination);
      const sort: SortCriteria[] = sortJson ? JSON.parse(sortJson) : [];
      this.applySort(queryBuilder, this.alias, sort);
      const result= await queryBuilder.getMany();
      const duration = Date.now() - start;
      console.log(`[MySQL Query] Fetch Alarms - Time: ${duration}ms`);
      return {result, total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async generateExcelFile(filtersJson?: string,): Promise<string> {
      try {
        const queryBuilder = await this.alarmRepository.createQueryBuilder(this.alias)
        this.logger.log('filter:', filtersJson);
        const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
        this.applyFilters(queryBuilder,this.alias,filters);
        const alarms= await queryBuilder.getMany();
        const alarmsDto = alarms.map((alarm) => ({
          deviceId: alarm.deviceId,
          datetime: alarm.datetime,
          alarmCode: alarm.alarmCode,
          latitude: alarm.latitude,
          longitude: alarm.longitude,
          gpsPositioning: alarm.gpsPositioning,
          status: alarm.status,
          createdDate: alarm.createdDate,
        }));
        const worksheet = XLSX.utils.json_to_sheet(alarmsDto);
        this.autoFitColumns(worksheet, alarmsDto);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Alarms');
        const directoryPath = join(__dirname, 'downloads');
        const filePath = join(directoryPath, 'alarms.xlsx');
        const fs = require('fs');
        if (!fs.existsSync(directoryPath)) {
          fs.mkdirSync(directoryPath);
        }
        XLSX.writeFile(workbook, filePath);
        this.logger.log('Excel file created at:', filePath);
        return filePath; // Return file path for download  
      } catch (error) {
        this.logger.log("generateExcelFile=>",error);
        throw new Error('Failed to generate Excel file');
      }
      
  }
  async getAlarmCodes(): Promise<any[]>{
    try {
      return await this.alarmRepository.createQueryBuilder(this.alias)
      .select(`DISTINCT ${this.alias}.alarmCode`, "alarmCode")
      .orderBy("alarmCode", "ASC") 
      .getRawMany();
    } catch (error) {
      this.logger.error('getAlarmCodes=>', error);
    }
  }
  async getGpsPositioning(): Promise<any[]>{
    try {
      return await this.alarmRepository.createQueryBuilder(this.alias)
      .select(`DISTINCT ${this.alias}.gpsPositioning`, "gpsPositioning")
      .orderBy("gpsPositioning", "ASC") 
      .getRawMany();
      
    } catch (error) {
      this.logger.error('getGpsPositioning=>', error);
    }
  }
  async getStatus(): Promise<any[]>{
    try {
      return await this.alarmRepository.createQueryBuilder(this.alias)
      .select(`DISTINCT ${this.alias}.status`, "status")
      .orderBy("status", "ASC") 
      .getRawMany();
      
    } catch (error) {
      this.logger.error('getStatus=>', error);
    }
  }


}



