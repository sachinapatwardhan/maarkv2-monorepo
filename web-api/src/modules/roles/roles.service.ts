
import { Tblrole, } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, MultiResponseDto, PropertyFilter, RoleInfoDto, SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { plainToInstance } from 'class-transformer';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { pick } from '../../services/utilities';


@Injectable()
export class RolesService extends GenericQueryService<Tblrole>{
  private readonly logger = new Logger(RolesService.name);
  private alias='tblrole';

  constructor(
     private readonly dataSource: DataSource,
     @InjectRepository(Tblrole) private readonly roleRepository: Repository<Tblrole>,
     )  {
     super(roleRepository);
  }
 

  async getData(){
    return await { message: 'Hello Roles API' };
  }

  async getOne(dto: GetByIdDto): Promise<SingleResponseDto<RoleInfoDto>> {
    try {
      const entity = await this.dataSource.getRepository(Tblrole).findOne({ where:{ id: dto.id }});
      if (!entity) {
        return {
          success: false,
          message: 'Role not found.',
        };
      }
      const role: RoleInfoDto = plainToInstance(RoleInfoDto, entity);
      return {
        success: true,
        message: 'Role found.',
        data: {
          result: role,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Role. ${error}`,
      };  
    }
  }
  
  async getAll(filtersJson?: string,paginationJson?: string, propertyJson?: string): Promise<{result:any[], total:number}> {
      try {

        const queryBuilder = this.roleRepository.createQueryBuilder(this.alias)
          .andWhere(`${this.alias}.isDeleted= :isDeleted`, { isDeleted: 0 })
          .leftJoinAndSelect(`${this.alias}.users`, 'users')
          .leftJoinAndSelect(`${this.alias}.permissions`, 'permissions');
          
        const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
        this.applyFilters(queryBuilder,this.alias,filters);
        
        // const propFilter :PropertyFilter = propertyJson? JSON.parse(propertyJson):{};
        // if(propFilter && propFilter.name==="licenceStatus"){
        //     await this.applyFilterLicenceStatus(queryBuilder,propFilter.value);
        // }
        
        const total = await queryBuilder.getCount(); 
        
        const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:50};
        this.applyPagination(queryBuilder,pagination);
        const result= await queryBuilder.getMany();

        const roles = await result.map(entity => {
          return {
            id: entity.id,
            name: entity.roleName,
            description: entity?.Description,
            users: entity.roleUsers.map((roleUser) => pick(roleUser.user, ['id','username','email','profileName'])),
            userCount: entity.roleUsers?.length,
            permissions: entity.permissions.map((user) => pick(user, ['id','code'])),
            permissionCount: entity.permissions?.length,
          };
        });

        return {result:roles, total }
        
      } catch (error) {
        this.logger.error('getAll=>', error);
      }
  }

  async getList(): Promise<{result:any[], total:number}> {
    try {

      const result = await this.roleRepository
          .createQueryBuilder(this.alias)
          .orderBy(`${this.alias}.roleName`, 'ASC') 
          .getMany();
      const listRoles = result.map(entity => {
        return {
          id: entity.id,
          name: entity.roleName
        };
      });
      return { result: listRoles, total: listRoles.length   }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }

  async create(dto: RoleInfoDto): Promise<SingleResponseDto<RoleInfoDto>> {
    try {
      const existingUser = await this.dataSource.getRepository(Tblrole).findOne({ where: [{ roleName: dto.name }], });
      if (existingUser) {
        return {
          success: false,
          message: 'Roelname already in use.',
        };
      }
      const newRole = this.dataSource.getRepository(Tblrole).create(dto);  
      const role: RoleInfoDto = plainToInstance(RoleInfoDto, newRole);
      return {
        success: true,
        message: 'Role created.',
        data: {
          result: role,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error creating role. ${error}`,
      };
    }
  }
}
 