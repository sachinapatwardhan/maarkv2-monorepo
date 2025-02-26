/* eslint-disable @typescript-eslint/no-explicit-any */

import { Tbluserinformation, Tblvehicle, } from '@bugz-mono/shared-database';
import { CustomerInfoDto, FilterCriteria, GetByIdDto, } from '@bugz-mono/shared-dtos';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { Injectable,  Logger, } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { DataSource, In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { pick } from 'web-api/src/services/utilities';




@Injectable()
export class CustomersService extends GenericQueryService<Tbluserinformation>{
  private readonly logger = new Logger(CustomersService.name);
  private alias='tbluserinformation';
  
  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Tbluserinformation) private readonly customerRepository: Repository<Tbluserinformation>,
    )  {
    super(customerRepository);
    
  }
  async getData(){
    return await { message: 'Hello from Customer API' };
  }
  async getOne(dto:GetByIdDto): Promise<Tbluserinformation> {
    try {
      return await this.customerRepository.createQueryBuilder(this.alias)
      .where(`${this.alias}.id= :customerId`, { customerId: dto.id })
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect('userRoles.role', "role")
      .getOne();  
    } catch (error) {
      this.logger.error("getOne=>",error);
    }
  }
  async getAll(filtersJson?: string,paginationJson?: string): Promise<{result:any[], total:number}> {
    try {
      const start = Date.now();
      const queryBuilder = this.customerRepository.createQueryBuilder(this.alias)
      .leftJoinAndSelect(`${this.alias}.userRoles`, 'userRoles')
      .leftJoinAndSelect(`${this.alias}.app`, "app")
      .leftJoinAndSelect(`${this.alias}.vehicles`, 'vehicles', 'vehicles.isDelete = :isDelete', { isDelete: 0 })
      .leftJoinAndSelect(`vehicles.vehicleType`, 'vehicleType')
      .leftJoinAndSelect(`vehicles.device`, 'device')
      .leftJoinAndSelect('userRoles.role', "role")
      .where(`userRoles.roleId = :roleId`, { roleId: 3 });

      const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
      this.applyFilters(queryBuilder,this.alias,filters);
      const total = await queryBuilder.getCount(); 
      
      const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:10};
      this.applyPagination(queryBuilder,pagination);

      const result= await queryBuilder.getMany();


      const duration = Date.now() - start;
      console.log(`[MySQL Query] Fetch Users - Time: ${duration}ms`);

      const customers: CustomerInfoDto[] = result.map(entity => {
        return {
          appId : entity.app?.id,
          appName: entity.app?.appName,
          country: entity.country,
          stateProvince: entity.stateProvince,
          city: entity.city,
          email: entity.email,
          gender: entity.gender,
          id: entity.id,
          image: entity.image,
          phone: entity.phone,
          profileName: entity.profileName,
          roleNames: entity.roleNames,
          username: entity.username,
          lastLogin: entity.lastLogin,
          vehicleCount: entity.vehicleCount,
          vehicles: entity.vehicles.map((vehicle) => { 
            return { 
              id: vehicle.id, 
              name: vehicle.name,
              vehicleType:vehicle.vehicleType?.type,
              deviceId: vehicle.device?.deviceId,
              deviceType: vehicle.deviceType,
              renewaldate: vehicle.renewaldate,
              version: vehicle.device?.version,
              status: vehicle.device?.status,
              remark: vehicle.device?.remark,
            };
          })
        };
      });
      return {result:customers, total: total }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

}



