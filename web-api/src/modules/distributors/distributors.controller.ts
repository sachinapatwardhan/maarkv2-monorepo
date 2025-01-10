/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {  Body, ClassSerializerInterceptor, Controller, Get, HttpException, Logger, Post, Query, Res, UseGuards, UseInterceptors,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, AddEditDeviceDto, AddEditVehicleDto,  } from '@bugz-mono/shared-dtos';
import { DistributorsService } from './distributors.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('distributors')
export class DistributorsController {
  private readonly logger = new Logger(DistributorsController.name);
  constructor(private readonly distributorsService: DistributorsService) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.distributorsService.getOne(dto);  
      if (!result) {
        return {
          success: false,
          message: 'Distributor not found.',
        };
      }
      return {
        success: true,
        message: 'Distributor found.',
        data: {
          result: result,
        },
      };  
    } catch (error) {
      this.logger.error('getOne=>', error);
      return {
        success: false,
        message: 'Error fetching Distributor.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,): Promise<MultiResponseDto<any>> {
    try {

      const {distributors,total} = await this.distributorsService.getAll(filtersJson, paginationJson);
      return {
        success: true,
        message: 'Distributor(s) found.',
        data: {
          result: distributors,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Distributors.',
      };
    }
  }
   
  @UseGuards(JwtAuthGuard)
  @Get('select-list')
  async getAllForSelection(): Promise<MultiResponseDto<any>> {
     try {
      const {distributors,total} = await this.distributorsService.getAllForSelection();
       return {
         success: true,
         message: 'Distributor(s) found.',
         data: {
           result: distributors,
           resultCount: total,
         },
       };  
     } catch (error) {
       return {
         success: false,
         message: 'Error fetching Distributors.',
       };
     }
   }

}






