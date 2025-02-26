import { Tblpermission, Tblrole, Tblrolepermission, } from '@bugz-mono/shared-database';
import { FilterCriteria, GetByIdDto, MultiResponseDto, PermissionInfoDto, PropertyFilter, RoleInfoDto, SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { plainToInstance } from 'class-transformer';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pagination } from '@bugz-mono/shared-interfaces';
import { pick } from '../../services/utilities';

@Injectable()
export class PermissionsService extends GenericQueryService<Tblpermission>{
  private readonly logger = new Logger(PermissionsService.name);
  private alias='tblpermission';
  constructor(
     private readonly dataSource: DataSource,
     @InjectRepository(Tblpermission) private readonly permissionRepository: Repository<Tblpermission>,
     )  {
     super(permissionRepository);
  }
  async getData(){
    return await { message: 'Hello Roles API' };
  }
  
  async populateTable(){
    const arrNames: string[] =['CUSTOMERS','VEHICLES','TRACKERS','GPS','ALARM','CANBUS','DRIVING-BEHAVIOUR','HAND-SHAKE','VEHICLE-TYPE','LANGUAGE','MOBILE-LANGUAGE-RESOURCE',
      'SERVICE-TYPE','TELEPHONE-COMPANY','APP-INFO','APP-SETTINGS','ATTRIBUTES','USERS','ROLES','PERMISSIONS','ASSIGN-DEVICE','ASSIGN-LICENCE','ASSIGN-RETAILER',
      'AUDIT-LOG','AUDIT-LOG-LICENCE','GPS-DELETED-DATA','EMAIL-SETTINGS','USER-FEEDBACK','ASSIGN-ANGENT-RETAILER','ASSIGN-DISTRIBUTOR','EMAIL-TEMPLATE',
      'SIM','UTILITY','TRANSFER-DEVICE','RENEW-MANAGEMENT','ORDER','RENEWAL-PRICE','PRODUCT','DETACT-SIM','ATTACH-SIM','TERMINATE-SIM'
    ];
    const arrPermissions:string[]=['MENU','LISTING','VIEW','UPDATE','DELETE','CREATE'];
    const combinedValues: string[] = arrNames.flatMap(name => arrPermissions.map(permission => `${name}.${permission}`));
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      await queryRunner.query(`TRUNCATE TABLE tblpermission;`);
      for (const value of combinedValues) {
        await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, [value]);
      }
      //#region CUSTOMERS
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['CUSTOMERS.SHOW-DEVICES']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['CUSTOMERS.RESET-PASSWORD']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['CUSTOMERS.CHANGE-PASSWORD']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['CUSTOMERS.LOGIN']);
      //#endregion
      //#region   VEHICLES
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['VEHICLES.DOWNLOAD-VEHICLES']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['VEHICLES.DOWNLOAD-TEMPLATE']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['VEHICLES.UPLOAD-VEHICLES']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['VEHICLES.UPDATE-EXPIRY']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['VEHICLES.VIEW-DETAILS']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['VEHICLES.VIEW-LOCATION']);
      await queryRunner.query(`INSERT INTO tblpermission (code) VALUES (?);`, ['VEHICLES.VIEW-GPS-DATA']);
      //#endregion

      await queryRunner.commitTransaction();
      console.log('Records inserted successfully!');
    } catch (error) {
      console.error('Error occurred:', error);
      await queryRunner.rollbackTransaction();
    } finally {
      await queryRunner.release();
    }
  }
  async getOne(dto: GetByIdDto): Promise<SingleResponseDto<PermissionInfoDto>> {
    try {
      const entity = await this.permissionRepository.createQueryBuilder(this.alias)
          .where(`${this.alias}.id= :permissionID`, { permissionID: dto.id })
          .leftJoinAndSelect(`${this.alias}.permissionRoles`, 'permissionRoles')
          .leftJoinAndSelect(`permissionRoles.role`, 'role')
          .getOne();

      if (!entity) {
        return {
          success: false,
          message: 'Permission not found.',
        };
      }
      const permission: PermissionInfoDto = await {
        id: entity.id,
        code: entity.code,
        description: entity.description,
        group: entity.groupName,
        roleCount: entity?.permissionRoles.length,
        roles: entity.permissionRoles.map((permissionRole) => pick(permissionRole.role, ['id','roleName'])),
        // roleNames:entity.roleNames
      };
      
      
      return {
        success: true,
        message: 'Permission found.',
        data: {
          result: permission,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Permission. ${error}`,
      };  
    }
  }

  async getAll(filtersJson?: string,paginationJson?: string, propertyJson?: string): Promise<{result:any[], total:number}> {
      try {
        const queryBuilder = this.permissionRepository.createQueryBuilder(this.alias)
          .leftJoinAndSelect(`${this.alias}.permissionRoles`, 'permissionRoles')
          .leftJoinAndSelect(`permissionRoles.role`, 'role')
          .orderBy(`${this.alias}.code`, 'ASC');
        
        const filters: FilterCriteria[] = filtersJson ? JSON.parse(filtersJson) : [];  
        this.applyFilters(queryBuilder,this.alias,filters);
        const total = await queryBuilder.getCount(); 
        this.logger.error('found permissions:', total);
        const pagination: Pagination = paginationJson ? JSON.parse(paginationJson) : { page :1, limit:50};
        this.applyPagination(queryBuilder,pagination);
        const result= await queryBuilder.getMany();

        // const permissions = await result.map(entity => {
        //   return {
        //     id: entity.id,
        //     code: entity.code,
        //     description: entity.description,
        //     group: entity.groupName,
        //     roleCount: entity?.permissionRoles.length,
        //     roles: entity.permissionRoles.map((permissionRole) => pick(permissionRole.role, ['id','roleName'])),
        //     roleNames:entity.roleNames,
        //   };
        // });

        return {result:result, total }
        
      } catch (error) {
        this.logger.error('getAll=>', error);
      }
  }
  async getList(): Promise<{result:any[], total:number}> {
    try {

      const result = await this.permissionRepository
          .createQueryBuilder(this.alias)
          .getMany();
          // .orderBy(`${this.alias}.code`, 'ASC') 
      const listPermissions = result.map(entity => {
        return {
          id: entity.id,
          name: entity.code
        };
      });
      return { result: listPermissions, total: listPermissions.length   }
      
    } catch (error) {
      this.logger.error('getAll=>', error);
    }
  }
  async create(dto: PermissionInfoDto): Promise<PermissionInfoDto> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try { 
      const duplicatePermission = await queryRunner.manager.findOne(Tblpermission, { where: { code: dto.code } });
      if (duplicatePermission) {
        if (duplicatePermission.code === dto.code) {
          throw new ConflictException('Permission Code is already in use.');
        }
      }
      await queryRunner.startTransaction();
      const newPermission= queryRunner.manager.create(Tblpermission, dto);
      const newlyCreatedPermission = await queryRunner.manager.save(newPermission);
      await queryRunner.commitTransaction();
      return dto;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("create=>",error);
      throw error;
    } finally {
      await queryRunner.release();
    }  
  }
  async update(dto:PermissionInfoDto){
      const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
        try { 
        await queryRunner.startTransaction();
        const permission = await this.permissionRepository.createQueryBuilder(this.alias)
        .where(`${this.alias}.id= :permissionId`, { permissionId: dto.id })
        .getOne();
        if (!permission) {
          throw new NotFoundException('Permission not found');
        }
        permission.code=dto.code;
        permission.description=dto.description;
        await queryRunner.manager.save(Tblpermission, permission);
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
 