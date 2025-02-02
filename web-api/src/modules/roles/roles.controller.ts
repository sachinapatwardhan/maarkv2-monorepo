import { Body, Controller, Get, Logger, Post, Query, UseGuards,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, RoleInfoDto,  } from '@bugz-mono/shared-dtos';
import { RolesService } from './roles.service';
import { plainToInstance } from 'class-transformer';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('roles')
export class RolesController {
  private readonly logger = new Logger(RolesController.name);

  constructor(
    private readonly rolesService: RolesService,
  private configService : ConfigService,) {
  }

  @Get()
  async getData() {
    return this.rolesService.getData();
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<RoleInfoDto>> {
    return this.rolesService.getOne(dto);
  }
  
  // @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,@Query('propertyJson') propertyJson?: string,): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.rolesService.getAll(filtersJson, paginationJson,propertyJson);
      return {
        success: true,
        message: 'Role(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Roles.',
      };
    }
  }

  // @UseGuards(JwtAuthGuard)
  @Get('getRolePermissions')
  async getRolePermissions(@Query('roleName') roleName?: string, ): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.rolesService.getRolePermissions(roleName);
      return {
        success: true,
        message: 'Role Permission(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Role Permissions.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getList')
  async getList(): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.rolesService.getList();
      return {
        success: true,
        message: 'Roles(s) found.' + this.configService.get<string>('JWT_EXPIRATION','900'),
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Apps.',
      };
    }
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('find')
  async find(
    @Query('filters') filtersJson: string,
    @Query('sort') sortJson: string,
    @Query('pagination') paginationJson: string,
    @Query('joins') joinsJson: string,) : Promise<MultiResponseDto<RoleInfoDto>> {
    try {
      const result = await this.rolesService.query(filtersJson,sortJson,paginationJson,joinsJson);
      const roles= plainToInstance(RoleInfoDto, result.data);
      return {
        success: true,
        message: 'Role(s) found.',
        data: {
          result: roles,
          resultCount: result.total,
        },
      };  
    } catch (err) {
      this.logger.log(err);
      return {
        success: false,
        message: 'Role(s) not found.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(@Body() dto: RoleInfoDto): Promise<SingleResponseDto<RoleInfoDto>> {
    return this.rolesService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('update')
  async update(@Body() dto: RoleInfoDto): Promise<SingleResponseDto<RoleInfoDto>> {
    try {
      const result = await this.rolesService.update(dto);
      return { success:true, message: 'Role updated successfully!', data:{result : result} };
    } catch (error) {
      return { success: false,  message: `Error updating Role. ${error.message}`,};
    }
  }
  
}
