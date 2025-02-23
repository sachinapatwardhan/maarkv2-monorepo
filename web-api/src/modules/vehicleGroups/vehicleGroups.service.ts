import {  TblVehicleGroup, } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto,  SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { pick } from '../../services/utilities';


@Injectable()
export class VehicleGroupsService extends GenericQueryService<TblVehicleGroup>{
  private readonly logger = new Logger(VehicleGroupsService.name);
  private alias='tblvehiclegroup';
  constructor(
     private readonly dataSource: DataSource,
     @InjectRepository(TblVehicleGroup) private readonly vehicleGroupRepository: Repository<TblVehicleGroup>,
     )  {
     super(vehicleGroupRepository);
  }
  
  async getData(){
    return await { message: 'Hello Roles API' };
  }
  async getOne(dto: GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const entity = await this.vehicleGroupRepository.createQueryBuilder(this.alias)
          .where(`${this.alias}.id= :groupId`, { groupId: dto.id })
          .leftJoinAndSelect(`${this.alias}.user`, 'user')
          .getOne();

      if (!entity) {
        return {
          success: false,
          message: 'Vehicle group not found.',
        };
      }
      

      return {
        success: true,
        message: 'Vehicle group found.',
        data: {
          result: entity,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Vehicle group. ${error}`,
      };  
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string, propertyJson?: string): Promise<{result:any[], total:number}> {
      try {
        const start = Date.now();
        const queryBuilder = this.vehicleGroupRepository.createQueryBuilder(this.alias)
          .leftJoinAndSelect(`${this.alias}.user`, 'user');
          
        const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
        this.applyFilters(queryBuilder,this.alias,filters);
        const total = await queryBuilder.getCount(); 
        const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:50};
        this.applyPagination(queryBuilder,pagination);
        const result= await queryBuilder.getMany();

        const duration = Date.now() - start;
        console.log(`[MySQL Query] Fetch Roles - Time: ${duration}ms`);
        return {result:result, total }
        
      } catch (error) {
        this.logger.error('getAll=>', error);
      }
  }

  async getList(): Promise<{result:any[], total:number}> {
    try {

      const result = await this.vehicleGroupRepository
          .createQueryBuilder(this.alias)
          .orderBy(`${this.alias}.groupName`, 'ASC') 
          .getMany();
      const listRoles = result.map(entity => {
        return {
          id: entity.id,
          name: entity.groupName
        };
      });
      return { result: listRoles, total: listRoles.length   }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  
  

}
 