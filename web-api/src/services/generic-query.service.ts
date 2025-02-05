/* eslint-disable @typescript-eslint/no-unused-vars */

import { SelectQueryBuilder, Repository, QueryRunner, QueryBuilder,  } from 'typeorm';
import { FilterCriteria, } from '@bugz-mono/shared-dtos';
import { SortCriteria } from '@bugz-mono/shared-interfaces';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { JoinCriteria } from '@bugz-mono/shared-interfaces';
import * as XLSX from 'xlsx';

export class GenericQueryService<T> {
  constructor(private readonly repository: Repository<T>) {
    
  }
  async query( filtersJson?: string, sortJson?: string, paginationJson?: string, joinsJson?: string): Promise<{ data: T[]; total: number }> {
    try {
      const alias = this.repository.metadata.targetName.toLowerCase(); 
      const queryBuilder = this.repository.createQueryBuilder(alias);

      // console.log('querybuilder:', queryBuilder.getSql());
      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      const sort: SortCriteria[] = sortJson ? JSON.parse(sortJson) : [];
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:10};
      const joins: JoinCriteria[] = joinsJson ? JSON.parse(joinsJson) : [];
      
      this.applyFilters(queryBuilder, alias, filters);
      this.applySort(queryBuilder, alias, sort);
      this.applyJoins(queryBuilder, joins);
      
      const total = await queryBuilder.getCount(); 
      if(pagination){
        const { page, limit } = pagination;
        queryBuilder.skip((page - 1) * limit).take(limit);
      }
      console.log('--------------------------------------------------------------------');
      console.log(queryBuilder.getQuery());
      const data = await queryBuilder.getMany();
      
      return { data, total };  
    } catch (error) {
      console.error('GENERIC FUNCTION ERROR:', error);
    }
  }
  applyFilters( queryBuilder: SelectQueryBuilder<T>, alias: string,filters: FilterCriteria[] = [] ): void {
    try {
      filters.forEach((filter, index) => {
          let paramArray=[];    
          const paramKey = `filterValue${index}`;
          const [aliasFK, field] = filter.field.split('.');
          const fullField = (aliasFK && field) ? `${aliasFK}.${field}` : `${alias}.${filter.field}`;
          let whereExpression='';
          let whereParams ={ [paramKey]: filter.value }
          try {
            switch (filter.operator) {
              case 'eq':  whereExpression =`${fullField} = :${paramKey}`; break;
              case 'ne':  whereExpression =`${fullField} != :${paramKey}`; break;
              case 'lt':  whereExpression =`${fullField} < :${paramKey}`; break;
              case 'lte': whereExpression = `${fullField} <= :${paramKey}`; break;
              case 'gt':  whereExpression = `${fullField} > :${paramKey}`; break;
              case 'gte': whereExpression = `${fullField} >= :${paramKey}`; break;
              case 'like': 
                whereExpression = `${fullField} LIKE :${paramKey}`; 
                whereParams={ [paramKey]: `%${filter.value}%` }; break;
              case 'in': 
               // Handle both numeric and string arrays
                paramArray = filter.value.split(',').map((item) => {
                  const trimmedItem = item.trim();
                  return isNaN(trimmedItem as any) ? trimmedItem : Number(trimmedItem);
                });
                whereExpression = `${fullField} IN (:...${paramKey})`;
                whereParams = { [paramKey]: paramArray };
                break; 
              case 'isnull':
                whereExpression = `${fullField} IS NULL`;
                whereParams = {}; // No parameters needed for NULL check
                break;
              case 'isnotnull':
                whereExpression = `${fullField} IS NOT NULL`;
                whereParams = {}; // No parameters needed for NOT NULL check
                break;
              default:
                throw new Error(`Unsupported filter operator: ${filter.operator}`);
            }
            if(filter.combine==='and'){
              queryBuilder.andWhere(whereExpression,whereParams);
            }
            if(filter.combine==='or'){
              queryBuilder.orWhere(whereExpression,whereParams);
            }
          } catch (error) {
            console.log('ERROR FILTER FUNCTION',error);  
          }
      });  
    } catch (error) {
      console.error(error)
    }
  }
  applySort(
    queryBuilder: SelectQueryBuilder<T>,
    alias: string,
    sort: SortCriteria[] = [],
  ): void {
    sort.forEach((sortItem) => {
      // const fullField = `${alias}.${sortItem.field}`;
      queryBuilder.addOrderBy(sortItem.field, sortItem.order);
    });
  }
  applyPagination(
    queryBuilder: SelectQueryBuilder<T>,
    pagination: Pagination,
  ): void {
    const { page, limit } = pagination;
    queryBuilder.skip((page - 1) * limit).take(limit);
  }
  applyJoins(
    queryBuilder: SelectQueryBuilder<T>,
    joins: JoinCriteria[] = [],
  ): void {
    joins.forEach((join) => {
      if (join.type === 'left') {
        queryBuilder.leftJoinAndSelect(`${queryBuilder.alias}.${join.relation}`, join.alias);
      } else {
        queryBuilder.innerJoinAndSelect(`${queryBuilder.alias}.${join.relation}`, join.alias);
      }
    });
  }
  async autoFitColumns(worksheet: XLSX.WorkSheet, jsonData: any[]) {
    const colWidths = Object.keys(jsonData[0] || {}).map((key) => {
      let maxLength = key.length;
      const skipAutoSize = jsonData.some((row) => {
        const cellValue = row[key];
        return cellValue instanceof Date || !isNaN(Date.parse(cellValue)); // Check for date-like values
      });
      if (!skipAutoSize) {
        jsonData.forEach((row) => {
          const cellValue = row[key];
          if (cellValue) {
            maxLength = Math.max(maxLength, cellValue.toString().length);
          }
        });
      }
      return { wch: skipAutoSize ? 10 : maxLength + 2 };
    });
    worksheet['!cols'] = colWidths;
  }

}

