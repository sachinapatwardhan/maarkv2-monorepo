import { Body, Controller, Get, Logger, Post, Query, UseGuards,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, RoleInfoDto,  } from '@bugz-mono/shared-dtos';
import { RolesService } from './roles.service';
import { plainToInstance } from 'class-transformer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('roles')
export class RolesController {
  private readonly logger = new Logger(RolesController.name);

  constructor(private readonly rolesService: RolesService) {
  }

  @Get()
  async getData() {
    return this.rolesService.getData();
  }
  
  // @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<RoleInfoDto>> {
    return this.rolesService.getOne(dto);
  }
  
  // @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll() : Promise<MultiResponseDto<RoleInfoDto>> {
      return await this.rolesService.getAll();
  }

  // @UseGuards(JwtAuthGuard)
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
  // @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(@Body() dto: RoleInfoDto): Promise<SingleResponseDto<RoleInfoDto>> {
    return this.rolesService.create(dto);
  }

}
