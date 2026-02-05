import {
  Body,
  Controller,
  Get,
  Logger,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  SingleResponseDto,
  MultiResponseDto,
  GetByIdDto,
  UpdateSimDetailDto,
  AddEditSimInfoDto,
  SimWarrantyReplaceDto,
} from '@bugz-mono/shared-dtos';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SimDetailService } from './simDetail.service';

@Controller('sim-detail')
export class SimDetailController {
  private readonly logger = new Logger(SimDetailController.name);
  constructor(private readonly simDetailService: SimDetailService) {}

  @UseGuards(JwtAuthGuard)
  @Get('getOneBySerial')
  async getOneBySerial(
    @Query('serialNum') serialNum: string
  ): Promise<SingleResponseDto<any>> {
    try {
      const entity = await this.simDetailService.getOneBySerial(serialNum);
      if (!entity) {
        return {
          success: false,
          message: 'SIM not found.',
        };
      }
      return {
        success: true,
        message: 'SIM found.',
        data: {
          result: entity,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'SIM details not found.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const entity = await this.simDetailService.getOne(dto);
      if (!entity) {
        return {
          success: false,
          message: 'SIM not found.',
        };
      }
      return {
        success: true,
        message: 'SIM found.',
        data: {
          result: entity,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'SIM details not found.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(
    @Query('filters') filtersJson?: string,
    @Query('pagination') paginationJson?: string
  ): Promise<MultiResponseDto<any>> {
    try {
      const { result, total } = await this.simDetailService.getAll(
        filtersJson,
        paginationJson
      );
      if (!result) {
        return { success: true, message: 'no SIM details found.' };
      }
      return {
        success: true,
        message: 'SIM details found.',
        data: { result: result, resultCount: total },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching SIM details.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getList')
  async getList(
    @Query('filters') filtersJson?: string
  ): Promise<MultiResponseDto<any>> {
    try {
      const { result, total } = await this.simDetailService.getList(
        filtersJson
      );
      if (!result) {
        return {
          success: true,
          message: 'no details found.',
        };
      }
      return {
        success: true,
        message: 'sim details found.',
        data: { result: result, resultCount: total },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching sim details.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Put('update')
  async updateSimDetail(
    @Query('id') id: number,
    @Body() updateDto: UpdateSimDetailDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const updatedSim = await this.simDetailService.updateSimDetail(
        +id,
        updateDto
      );
      if (!updatedSim) {
        return {
          success: false,
          message: 'SIM details not updated.',
        };
      }
      return {
        success: true,
        message: 'Sim details updated.',
        data: { result: updatedSim },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error updating sim details.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(
    @Request() req,
    @Body() data: AddEditSimInfoDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const createdSim = await this.simDetailService.createSIM(
        data,
        req.user.userId
      );
      if (!createdSim) {
        return {
          success: false,
          message: 'Create SIM failed.',
        };
      }
      return {
        success: true,
        message: 'SIM Created.',
        data: { result: createdSim },
      };
    } catch (error) {
      console.log(JSON.stringify(error));
      this.logger.error('create=>', error);
      return {
        success: false,
        message: `Create SIM failed. ${error.message}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('update')
  async update(
    @Request() req,
    @Body() data: AddEditSimInfoDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const updatedSim = await this.simDetailService.updateSIM(
        data,
        req.user.userId
      );
      return {
        success: true,
        message: 'SIM found.',
        data: { result: updatedSim },
      };
    } catch (error) {
      this.logger.error('update=>', error);
      return {
        success: false,
        message: 'Update SIM failed.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('SaveSimReplaceMDetail')
  async saveSimReplace(@Request() req, @Body() dto: SimWarrantyReplaceDto) {
    const userId = req.user.userId;
    return this.simDetailService.saveSimReplaceMDetail(dto, userId);
  }
}
