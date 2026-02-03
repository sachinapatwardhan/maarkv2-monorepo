/* eslint-disable @typescript-eslint/no-explicit-any */
import { TblGpsData2, Tblgpsdevice } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto } from '@bugz-mono/shared-dtos';
import { Injectable, Logger } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { JoinCriteria, Pagination } from '@bugz-mono/shared-interfaces';
import { filter } from 'rxjs';

@Injectable()
export class GpsDataService extends GenericQueryService<TblGpsData2> {
  private readonly logger = new Logger(GpsDataService.name);
  private alias = 'tblGpsData2';
  excelColumns = ['IMEI', 'SIMSerialnumber', 'SIMPhoneno', 'Version'];

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(TblGpsData2)
    private readonly dataRepository: Repository<TblGpsData2>
  ) {
    super(dataRepository);
  }

  async getData() {
    return await { message: 'Hello from Devices API' };
  }

  async getDeviceLocation(deviceId: string): Promise<any> {
    try {
      return await this.dataRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.deviceId= :deviceId`, { deviceId: deviceId })
        .orderBy(`${this.alias}.Datetime`, 'ASC')
        .getOne();
    } catch (error) {
      this.logger.error('getOne=>', error);
    }
  }
  async getOne(dto: GetByIdDto): Promise<Tblgpsdevice> {
    try {
      return await this.dataRepository
        .createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :deviceId`, { deviceId: dto.id })
        .leftJoinAndSelect(`${this.alias}.telCo`, 'telCo')
        .leftJoinAndSelect(`${this.alias}.country`, 'country')
        .leftJoinAndSelect(`${this.alias}.simDetail`, 'simDetail')
        .getOne();
    } catch (error) {
      this.logger.error('getOne=>', error);
    }
  }
  async getAll(
    filtersJson?: string,
    paginationJson?: string,
    joinsJson?: string
  ): Promise<{ result: any[]; total: number }> {
    try {
      const start = Date.now();
      // .leftJoinAndSelect(`${this.alias}.device`, "device")
      const queryBuilder = await this.dataRepository
        .createQueryBuilder(this.alias)
        // .leftJoinAndSelect(`${this.alias}.device`, 'device')
        .orderBy(`${this.alias}.Datetime`, 'DESC');

      const filters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];

      console.log('applied filers: ', filters);
      this.applyFilters(queryBuilder, this.alias, filters);

      const total = await queryBuilder.getCount();

      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 10 };
      this.applyPagination(queryBuilder, pagination);

      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      this.applyJoins(queryBuilder, joins);

      const result = await queryBuilder.getMany();

      const duration = Date.now() - start;
      console.log(`[MySQL Query] Fetch Alarms - Time: ${duration}ms`);
      return { result, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async getDataBetweenDates(
    deviceId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<TblGpsData2[]> {
    return await this.dataRepository
      .createQueryBuilder(this.alias)
      .where(`${this.alias}.DeviceId = :deviceId`, { deviceId })
      .andWhere(`${this.alias}.Datetime BETWEEN :startDate AND :endDate`, {
        startDate,
        endDate,
      })
      .orderBy(`${this.alias}.Datetime`, 'ASC')
      .getMany();
  }
  async getLatestLocation(deviceId: string): Promise<TblGpsData2 | null> {
    return await this.dataRepository.findOne({
      where: { deviceId },
      order: { datetime: 'DESC' },
    });
  }
}
