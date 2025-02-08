import { Body, Controller, Get, Logger, Post, Query, UseGuards,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, PermissionInfoDto,  } from '@bugz-mono/shared-dtos';
import { ConfigService } from '@nestjs/config';
import { PermissionsService } from './permissions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('permissions')
export class PermissionsController {
  private readonly logger = new Logger(PermissionsController.name);

  constructor(
    private readonly permissionsService: PermissionsService,
    private configService : ConfigService,) {
  }

  @Get('generate')
  async GeeneratePermissions() {
    return this.permissionsService.populateTable();
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<PermissionInfoDto>> {
    return this.permissionsService.getOne(dto);
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,@Query('propertyJson') propertyJson?: string,): Promise<MultiResponseDto<PermissionInfoDto>> {
    try {
      const {result,total} = await this.permissionsService.getAll(filtersJson, paginationJson,propertyJson);
      return {
        success: true,
        message: 'Permission(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Permission.',
      };
    }
  }
  
  @Get('getList')
  async getList(): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.permissionsService.getList();
      return {
        success: true,
        message: 'Permission(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Permissions.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(@Body() dto: PermissionInfoDto): Promise<SingleResponseDto<PermissionInfoDto>> {
    try {
      const updatePermission = await this.permissionsService.create(dto);
      if(!updatePermission){
        return { success: false, message: 'failed creating Permission.' };
      }
      return { success: true, message: 'Permission created.', data: { result: updatePermission,}, };  
    } catch (error) {
      return {
        success: false,
        message: 'Error creating permission.',
      };
    }
  }

  // @UseGuards(JwtAuthGuard)
  @Post('update')
  async update(@Body() dto: PermissionInfoDto): Promise<SingleResponseDto<PermissionInfoDto>> {
    try {
      const result = await this.permissionsService.update(dto);
      return { success:true, message: 'Permission updated successfully!', data:{result : result} };
    } catch (error) {
      return { success: false,  message: `Error updating Permission. ${error.message}`,};
    }
  }
  
}
