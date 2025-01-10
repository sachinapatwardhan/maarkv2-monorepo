import { Controller, Get, Logger,  Query,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto,  } from '@bugz-mono/shared-dtos';
import { PermissionsService } from './permissions.service';
import { Tblpermission } from '@bugz-mono/shared-database';



@Controller('permissions')
export class PermissionsController {
  private readonly logger = new Logger(PermissionsController.name);
  constructor(private readonly permissionsService: PermissionsService) {
  }
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<Tblpermission>> {
    return this.permissionsService.getOne(dto);
  }
  @Get('find')
  async findAll(
    @Query('filters') filtersJson?: string,
    @Query('sort') sortJson?: string,
    @Query('pagination') paginationJson?: string,
    @Query('joins') joinsJson?: string,) : Promise<MultiResponseDto<Tblpermission>> {
    try {
      const result = await this.permissionsService.query(filtersJson,sortJson,paginationJson,joinsJson);
      return {
        success: true,
        message: 'Permission(s) found.',
        data: {
          result: result.data,
          resultCount: result.total,
        },
      };  
    } catch (err) {
      this.logger.log(err);
      return {
        success: false,
        message: `Permission(s) not found. ${err}`,
      };
    }
  }


}




