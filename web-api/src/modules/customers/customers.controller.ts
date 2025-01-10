/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {  Body, ClassSerializerInterceptor, Controller, Get, HttpException, Logger, Post, Query, Res, UseGuards, UseInterceptors,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, AddEditDeviceDto, AddEditVehicleDto,  } from '@bugz-mono/shared-dtos';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('customers')
export class CustomersController {
  private readonly logger = new Logger(CustomersController.name);
  constructor(private readonly customersService: CustomersService) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.customersService.getOne(dto);  
      if (!result) {
        return {
          success: false,
          message: 'Customer not found.',
        };
      }
      return {
        success: true,
        message: 'Customer found.',
        data: {
          result: result,
        },
      };  
    } catch (error) {
      this.logger.error('getOne=>', error);
      return {
        success: false,
        message: 'Error fetching Customer.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,): Promise<MultiResponseDto<any>> {
    try {

      const {result,total} = await this.customersService.getAll(filtersJson, paginationJson);
      return {
        success: true,
        message: 'Customer(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Customers.',
      };
    }
  }
  

  

}






