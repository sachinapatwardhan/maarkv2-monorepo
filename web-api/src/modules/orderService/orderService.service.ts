/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Tblappinfo,
  Tblorderservice,
  Tblorderservicestatus,
  Tbluserinformation,
} from '@bugz-mono/shared-database';
import { FilterCriteria } from '@bugz-mono/shared-dtos';
import { Pagination, SortCriteria } from '@bugz-mono/shared-interfaces';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GenericQueryService } from '../../services/generic-query.service';
import { Brackets, DataSource, Repository } from 'typeorm';
import * as XLSX from 'xlsx';
import { join } from 'path';
import { generateRandomFileName } from '../../services/utilities';
type DataTablesColumn = { data?: string };
type DataTablesOrder = { column?: number | string; dir?: string };

@Injectable()
export class OrderServiceService extends GenericQueryService<Tblorderservice> {
  private readonly logger = new Logger(OrderServiceService.name);
  private readonly alias = 'order';
  private readonly adminRoleNames = new Set([
    'Super Admin',
    'Admin',
    'HC CARGO',
    'Navi Track',
    'DoTracks',
  ]);

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tblorderservice)
    private readonly orderServiceRepository: Repository<Tblorderservice>,
    @InjectRepository(Tbluserinformation)
    private readonly userRepository: Repository<Tbluserinformation>
  ) {
    super(orderServiceRepository);
  }

  async getAll(
    filtersJson?: string,
    paginationJson?: string,
    sortJson?: string
  ): Promise<{ result: any[]; total: number }> {
    try {
      const qb = this.orderServiceRepository
        .createQueryBuilder(this.alias)
        .distinct(true)
        .leftJoinAndSelect(`${this.alias}.orderStatus`, 'status')
        .leftJoinAndSelect(`${this.alias}.customer`, 'user')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect('user.userRoles', 'userInRoles')
        .leftJoinAndSelect('userInRoles.role', 'role');

      const rawFilters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      const normalizedFilters =
        this.normalizeCreatedOnUtcDateFilters(rawFilters);
      const resolvedFilters = this.resolveFilterFieldAliases(normalizedFilters);

      const idUserFilter = resolvedFilters.find(
        (f) => f.field === 'IdUser' || f.field === 'idUser'
      );
      const filters = resolvedFilters.filter(
        (f) => f.field !== 'IdUser' && f.field !== 'idUser'
      );

      this.applyFilters(qb, this.alias, filters);

      if (idUserFilter?.value) {
        const foundUser = await this.userRepository
          .createQueryBuilder('foundUser')
          .leftJoinAndSelect('foundUser.userRoles', 'uir')
          .leftJoinAndSelect('uir.role', 'foundRole')
          .where('foundUser.id = :id', { id: idUserFilter.value })
          .getOne();

        let isAdmin = false;
        if (foundUser?.userRoles?.length) {
          for (const r of foundUser.userRoles) {
            const roleName = r.role?.roleName;
            if (roleName && this.adminRoleNames.has(roleName)) {
              isAdmin = true;
              break;
            }
          }
        }

        if (!isAdmin) {
          qb.andWhere('user.id = :userId', { userId: idUserFilter.value });
        }
      }

      const sort: SortCriteria[] = sortJson ? JSON.parse(sortJson) : [];
      if (sort.length > 0) {
        sort.forEach((s, index) => {
          const field = s.field.includes('.')
            ? s.field
            : `${this.alias}.${s.field}`;
          const direction = s.order === 'ASC' ? 'ASC' : 'DESC';
          if (index === 0) {
            qb.orderBy(field, direction);
          } else {
            qb.addOrderBy(field, direction);
          }
        });
      } else {
        qb.orderBy(`${this.alias}.createdOnUtc`, 'DESC');
      }

      const total = await qb.getCount();

      const pagination: Pagination = paginationJson
        ? JSON.parse(paginationJson)
        : { page: 1, limit: 20 };
      this.applyPagination(qb, pagination);

      const result = await qb.getMany();

      const orders = result.map((entity) => {
        return {
          id: entity.id,
          purchaseOrderNumber: entity.purchaseOrderNumber,
          createdDate: entity.createdOnUtc,
          orderNotes: entity.orderNotes,
          status: {
            id: entity.orderStatus?.id,
            name: entity.orderStatus?.orderStatus,
            tag: null,
          },
          app: {
            id: entity.app?.id,
            name: entity.app?.appName,
          },
          customer: {
            id: entity.customer?.id,
            email: entity.customer?.email,
            username: entity.customer?.username,
            country: entity.customer?.country,
            profileName: entity.customer?.profileName,
          },
          orderTotal: entity.orderNotes
            ? entity.orderNotes.split(',').length
            : 0,
        };
      });

      return { result: orders, total };
    } catch (error) {
      this.logger.error('getAll=>', error);
      throw error;
    }
  }

  async getOrderServiceStatuses(): Promise<any[]> {
    try {
      return await this.dataSource
        .getRepository(Tblorderservicestatus)
        .createQueryBuilder('orderservicestatus')
        .select(`DISTINCT orderservicestatus.orderStatus`, 'status')
        .orderBy('status', 'ASC')
        .getRawMany();
    } catch (error) {
      this.logger.error('getOrderServiceStatuses=>', error);
      return [];
    }
  }

  private normalizeCreatedOnUtcDateFilters(
    filters: FilterCriteria[]
  ): FilterCriteria[] {
    return (filters ?? []).map((filter) => {
      if (!filter?.field || !filter?.operator) {
        return filter;
      }

      const isCreatedOnUtcField =
        filter.field === 'createdOnUtc' ||
        filter.field.endsWith('.createdOnUtc');

      if (!isCreatedOnUtcField) {
        return filter;
      }

      if (typeof filter.value !== 'string') {
        return filter;
      }

      const raw = filter.value.trim();
      const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
      if (!isDateOnly) {
        return filter;
      }

      if (filter.operator === 'gte' || filter.operator === 'gt') {
        return { ...filter, value: this.toUtcDayStart(raw) };
      }

      if (filter.operator === 'lte') {
        return { ...filter, value: this.toUtcDayEnd(raw) };
      }

      if (filter.operator === 'lt') {
        return { ...filter, value: this.toUtcDayStart(raw) };
      }

      return filter;
    });
  }

  private resolveFilterFieldAliases(
    filters: FilterCriteria[]
  ): FilterCriteria[] {
    const fieldMap: Record<string, string> = {
      'status.name': 'status.orderStatus',
      'status.OrderStatus': 'status.orderStatus',
      'app.name': 'app.appName',
      'app.AppName': 'app.appName',
    };

    return (filters ?? []).map((filter) => {
      const mappedField = filter?.field ? fieldMap[filter.field] : undefined;
      return mappedField ? { ...filter, field: mappedField } : filter;
    });
  }

  private async isAdminUser(idUser?: number): Promise<boolean> {
    if (idUser === undefined || idUser === null) {
      return true;
    }

    const foundUser = await this.userRepository.findOne({
      where: { id: idUser },
      relations: {
        userRoles: { role: true },
      },
    });

    if (!foundUser) {
      return false;
    }

    const roleNames = foundUser.userRoles?.map((ur) => ur.role?.roleName) ?? [];
    return roleNames.some(
      (roleName) => roleName && this.adminRoleNames.has(roleName)
    );
  }
  private toUtcDayStart(raw: string): Date {
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) {
      throw new Error(`Invalid StartDate: ${raw}`);
    }
    return new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0)
    );
  }

  private toUtcDayEnd(raw: string): Date {
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) {
      throw new Error(`Invalid EndDate: ${raw}`);
    }
    return new Date(
      Date.UTC(
        d.getUTCFullYear(),
        d.getUTCMonth(),
        d.getUTCDate(),
        23,
        59,
        59,
        999
      )
    );
  }
  async generateOrdersExcelFile(filtersJson?: string): Promise<string> {
    try {
      console.log('filtersJson:', filtersJson);
      const qb = this.orderServiceRepository
        .createQueryBuilder(this.alias)
        .distinct(true)
        .leftJoinAndSelect(`${this.alias}.orderStatus`, 'status')
        .leftJoinAndSelect(`${this.alias}.customer`, 'user')
        .leftJoinAndSelect(`${this.alias}.app`, 'app')
        .leftJoinAndSelect('user.userRoles', 'userInRoles')
        .leftJoinAndSelect('userInRoles.role', 'role');

      const rawFilters: FilterCriteria[] = filtersJson
        ? JSON.parse(filtersJson)
        : [];
      const normalizedFilters =
        this.normalizeCreatedOnUtcDateFilters(rawFilters);

      const idUserFilter = normalizedFilters.find(
        (f) => f.field === 'IdUser' || f.field === 'idUser'
      );
      const filters = normalizedFilters.filter(
        (f) => f.field !== 'IdUser' && f.field !== 'idUser'
      );

      this.applyFilters(qb, this.alias, filters);

      if (idUserFilter?.value) {
        const foundUser = await this.userRepository
          .createQueryBuilder('foundUser')
          .leftJoinAndSelect('foundUser.userRoles', 'uir')
          .leftJoinAndSelect('uir.role', 'foundRole')
          .where('foundUser.id = :id', { id: idUserFilter.value })
          .getOne();

        let isAdmin = false;
        if (foundUser?.userRoles?.length) {
          for (const r of foundUser.userRoles) {
            const roleName = r.role?.roleName;
            if (roleName && this.adminRoleNames.has(roleName)) {
              isAdmin = true;
              break;
            }
          }
        }

        if (!isAdmin) {
          qb.andWhere('user.id = :userId', { userId: idUserFilter.value });
        }
      }

      qb.orderBy(`${this.alias}.createdOnUtc`, 'DESC');
      const result = await qb.getMany();
      console.log('Result:', result);
      const orders = result.map((entity) => {
        return {
          id: entity.id,
          purchaseOrderNumber: entity.purchaseOrderNumber,
          createdDate: entity.createdOnUtc,
          orderNotes: entity.orderNotes,
          status: entity.orderStatus?.orderStatus,
          app: entity.app?.appName,
          email: entity.customer?.email,
          username: entity.customer?.username,
          country: entity.customer?.country,
          profileName: entity.customer?.profileName,
          orderTotal: entity.orderNotes
            ? entity.orderNotes.split(',').length
            : 0,
        };
      });
      const worksheet = XLSX.utils.json_to_sheet(orders);
      this.autoFitColumns(worksheet, orders);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'OrderService');
      const directoryPath = join(__dirname, 'downloads');
      const filePath = join(directoryPath, generateRandomFileName('xlsx'));
      const fs = require('fs');
      if (!fs.existsSync(directoryPath)) {
        fs.mkdirSync(directoryPath);
      }
      XLSX.writeFile(workbook, filePath);
      return filePath;
    } catch (error) {
      this.logger.error('generateExcelFile=>', error);
      throw new Error('Failed to generate Excel file');
    }
  }
}
