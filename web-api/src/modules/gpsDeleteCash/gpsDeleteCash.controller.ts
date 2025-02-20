import {  Body, Controller, Get, Logger, Post, Query, UseGuards,   } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto,  } from '@bugz-mono/shared-dtos';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GpsDeleteCashService } from './gpsDeleteCash.service';
import { TblGpsDeleteCash } from '@bugz-mono/shared-database';

@Controller('delete-cash')
export class GpsDeleteCashController {
  private readonly logger = new Logger(GpsDeleteCashController.name);
  
  constructor(private readonly deleteCashService: GpsDeleteCashService) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.deleteCashService.getOne(dto);  
      if (!result) {
        return {
          success: false,
          message: 'Delete Cash not found.',
        };
      }
      return {
        success: true,
        message: 'Delete Cash found.',
        data: {
          result: result,
        },
      };  
    } catch (error) {
      this.logger.error('getOne=>', error);
      return {
        success: false,
        message: 'Error fetching Delete Cash.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.deleteCashService.getAll(filtersJson, paginationJson);
      return {
        success: true,
        message: 'Delete Cash(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Delete Cash.',
      };
    }
  }

    
  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(@Body() data: TblGpsDeleteCash): Promise<SingleResponseDto<any>> {
    try {
      const created = await this.deleteCashService.create(data);
      if(!created){
        return {
          success: false,
          message: 'Create GPS delete cash failed.',
        };  
      }
      return {
        success: true,
        message: 'GPS delete cash Created.',
        data: { result: created,},
      };  
    } catch (error) {
      console.log(JSON.stringify(error));
      this.logger.error("create=>", error);
      return {
        success: false,
        message: `${error.message}`,
      };
    }
  }  


  

}






