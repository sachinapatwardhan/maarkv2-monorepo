
import { Tblrole, Tblrolepermission, } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, MultiResponseDto, PropertyFilter, RoleInfoDto, SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { plainToInstance } from 'class-transformer';
import { DataSource, QueryRunner, Repository } from 'typeorm';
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
      const entity = await this.roleRepository.createQueryBuilder(this.alias)
          .where(`${this.alias}.id= :roleID`, { roleID: dto.id })
          .andWhere(`${this.alias}.isDeleted= :isDeleted`, { isDeleted: 0 })
          .leftJoinAndSelect(`${this.alias}.roleUsers`, 'roleUsers')
          .leftJoinAndSelect(`roleUsers.user`, 'user')
          .leftJoinAndSelect(`${this.alias}.rolePermissions`, 'rolePermissions')
          .leftJoinAndSelect(`rolePermissions.permission`, 'permission')
          .getOne();

      if (!entity) {
        return {
          success: false,
          message: 'Role not found.',
        };
      }
      const role: RoleInfoDto = await {
        id: entity.id,
        name: entity.roleName,
        country:entity.country,
        description:entity.Description,
        permissionCount: entity.rolePermissions?.length,
        userCount: entity.roleUsers?.length
      };
      role.users = entity.roleUsers.map(userRole => ({
        id: userRole.userId, // Adjust keys based on your database schema
        name: userRole.user.username, // Adjust keys based on your database schema
      }));
      role.permissions = entity.rolePermissions.map(rolePermission => ({
        id: rolePermission.permissionId, // Adjust keys based on your database schema
        name: rolePermission.permission.code, // Adjust keys based on your database schema
        tag: rolePermission.permission?.groupName
      }));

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
        const start = Date.now();
        const queryBuilder = this.roleRepository.createQueryBuilder(this.alias)
          .where(`${this.alias}.isDeleted= :isDeleted`, { isDeleted: 0 })
          .leftJoinAndSelect(`${this.alias}.roleUsers`, 'roleUsers')
          .leftJoinAndSelect(`roleUsers.user`, 'user')
          .leftJoinAndSelect(`${this.alias}.rolePermissions`, 'rolePermissions')
          .leftJoinAndSelect(`rolePermissions.permission`, 'permission');
          
        const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
        this.applyFilters(queryBuilder,this.alias,filters);
        const total = await queryBuilder.getCount(); 
        const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:50};
        this.applyPagination(queryBuilder,pagination);
        const result= await queryBuilder.getMany();

        const duration = Date.now() - start;
        console.log(`[MySQL Query] Fetch Roles - Time: ${duration}ms`);
        const roles = await result.map(entity => {
          return {
            id: entity.id,
            name: entity.roleName,
            description: entity?.Description,
            country:entity?.country,
            userCount: entity.roleUsers?.length,
            permissionCount: entity.rolePermissions?.length,
            permissions: entity.rolePermissions.map((rolePermission) => pick(rolePermission.permission, ['id','code'])),
            permissionCodes: entity.permissionCodes
          };
        });

        return {result:roles, total }
        
      } catch (error) {
        this.logger.error('getAll=>', error);
      }
  }
  async getRolePermissions(roleName: string): Promise<{result:any[], total:number}> {
    try {

      const queryBuilder = this.roleRepository.createQueryBuilder(this.alias)
        .where(`${this.alias}.roleName= :roleName`, { roleName: roleName })  
        .andWhere(`${this.alias}.isDeleted= :isDeleted`, { isDeleted: 0 })
        .leftJoinAndSelect(`${this.alias}.rolePermissions`, 'rolePermissions')
        .leftJoinAndSelect(`rolePermissions.permission`, 'permission');
        
      const total = await queryBuilder.getCount(); 
      const result= await queryBuilder.getMany();

      const roles = await result.map(entity => {
        return {
          id: entity.id,
          name: entity.roleName,
          description: entity?.Description,
          permissionCount: entity.rolePermissions?.length,
          permissions: entity.rolePermissions.map((rolePermission) => pick(rolePermission.permission, ['id','code'])),
          permissionCodes: entity.permissionCodes
        };
      });

      return {result:result, total }
      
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
  async update(dto:RoleInfoDto){
      const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
        try { 
        await queryRunner.startTransaction();
        const role = await this.roleRepository.createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :roleId`, { roleId: dto.id })
        .leftJoinAndSelect(`${this.alias}.rolePermissions`, 'rolePermissions')
        .leftJoinAndSelect('rolePermissions.permission', "permission")
        .getOne();
        if (!role) {
          throw new NotFoundException('Role not found');
        }
        role.roleName=dto.name;
        role.Description=dto.description;
        role.country=dto.country;
        await queryRunner.manager.delete<Tblrolepermission>(Tblrolepermission, {
          role: { id: role.id },
        });
        const rolePermissions = dto.permissions.map((permission) => {
          const rolePermission = new Tblrolepermission();
          rolePermission.role = role;
          rolePermission.permissionId = permission.id;
          return rolePermission;
        });
        await queryRunner.manager.save(Tblrolepermission, rolePermissions);
        await queryRunner.commitTransaction();
        return dto;
      } catch (error) {
        await queryRunner.rollbackTransaction();
        this.logger.error("update=>",error);
        throw error;
      } finally {
        await queryRunner.release();
      }  
  }

}
 