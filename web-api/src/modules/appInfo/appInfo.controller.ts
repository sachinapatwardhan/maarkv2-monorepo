import { Controller, Get, Logger, Query, Res, UseGuards, } from "@nestjs/common";
import { LicenceInfoDto, MultiResponseDto } from "@bugz-mono/shared-dtos";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { AppInfoService } from "./appInfo.service";

@Controller('app')
export class AppInfoController {
  private readonly logger = new Logger(AppInfoController.name);
  constructor(private readonly appInfoService: AppInfoService) {
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,@Query('sort') sortJson?: string,@Query('propertyJson') propertyJson?: string,): Promise<MultiResponseDto<LicenceInfoDto>> {
    try {
      const {result,total} = await this.appInfoService.getAll(filtersJson, paginationJson,sortJson,propertyJson);
      return {
        success: true,
        message: 'Apps(s) found.',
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
  @Get('getList')
  async getList(): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.appInfoService.getList();
      return {
        success: true,
        message: 'Apps(s) found.',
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

}