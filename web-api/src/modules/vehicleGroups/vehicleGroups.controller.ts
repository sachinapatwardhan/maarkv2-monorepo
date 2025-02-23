import { Body, Controller, Get, Logger, Post, Query, UseGuards,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, RoleInfoDto,  } from '@bugz-mono/shared-dtos';
import { plainToInstance } from 'class-transformer';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { VehicleGroupsService } from './vehicleGroups.service';

@Controller('vehicle-groups')
export class VehicleGroupsController {
  private readonly logger = new Logger(VehicleGroupsController.name);

  constructor(
    private readonly vehicleGroupService: VehicleGroupsService,
  private configService : ConfigService,) {
  }

  @Get()
  async getData() {
    return this.vehicleGroupService.getData();
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<RoleInfoDto>> {
    return this.vehicleGroupService.getOne(dto);
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,@Query('propertyJson') propertyJson?: string,): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.vehicleGroupService.getAll(filtersJson, paginationJson,propertyJson);
      return {
        success: true,
        message: 'Vehicle Group(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Vehicle Group.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getList')
  async getList(): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.vehicleGroupService.getList();
      return {
        success: true,
        message: 'Vehicle Group(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Vehicle Groups.',
      };
    }
  }
  
  
}
