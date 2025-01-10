
import { Tblrole, } from '@bugz-mono/shared-database';
import { GetByIdDto, MultiResponseDto, RoleInfoDto, SingleResponseDto, } from '@bugz-mono/shared-dtos';
import { Injectable, Logger } from '@nestjs/common';
import { GenericQueryService } from '../../services/generic-query.service';
import { plainToInstance } from 'class-transformer';
import { DataSource, Repository } from 'typeorm';


@Injectable()
export class RolesService extends GenericQueryService<Tblrole>{
  private readonly logger = new Logger(RolesService.name);
  roleRepository: Repository<Tblrole>;
  
  constructor(private readonly dataSource: DataSource)  {
    super(dataSource.getRepository(Tblrole));
    this.roleRepository= dataSource.getRepository(Tblrole);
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
  
  async getAll() : Promise<MultiResponseDto<RoleInfoDto>> {
    try {
      const [result,count] = await this.roleRepository.findAndCount();
      const roleDtos = plainToInstance(RoleInfoDto, result);
      return {
        success: true,
        message: 'Role(s) found.',
        data: {
          result: roleDtos,
          resultCount: count,
        },
      };   
    } catch (error) {
      this.logger.error(`getAll => ${error}`);
      return {
        success: false,
        message: `Role(s) not found. ${error}`,
      };
    } 
  }

  
  async create(dto: RoleInfoDto): Promise<SingleResponseDto<RoleInfoDto>> {
    try {
      const existingUser = await this.dataSource.getRepository(Tblrole).findOne({ where: [{ roleName: dto.RoleName }], });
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
 