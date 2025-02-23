/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {  Body, Controller, Get, Logger, Post, Query, UseGuards,   } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, AddEditVehicleDto, VehicleGeneralInfoDto,  } from '@bugz-mono/shared-dtos';
import { VehiclesService } from './vehicles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('vehicles')
export class VehiclesController {
  private readonly logger = new Logger(VehiclesController.name);
  
  constructor(private readonly vehiclesService: VehiclesService) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.vehiclesService.getOne(dto);  
      if (!result) {
        return {
          success: false,
          message: 'Vehicle not found.',
        };
      }
      return {
        success: true,
        message: 'Vehicle found.',
        data: {
          result: result,
        },
      };  
    } catch (error) {
      this.logger.error('getOne=>', error);
      return {
        success: false,
        message: 'Error fetching Vehicle.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.vehiclesService.getAll(filtersJson, paginationJson);
      return {
        success: true,
        message: 'vehicle(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Vehicles.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getGeneralInfo')
  async getGeneralInfo(@Query() dto: GetByIdDto): Promise<SingleResponseDto<VehicleGeneralInfoDto>> {
    return this.vehiclesService.getGeneralInfo(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('vehicle-types')
  async getVehicelTypes() : Promise<MultiResponseDto<any>> {
    try {
      const vehicleTypes = await this.vehiclesService.getVehicleTypes()
      return {
        success: true,
        message: 'Vehicle Type(s) found.',
        data: {
          result: vehicleTypes,
          resultCount: vehicleTypes.length,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Vehicle Types. ${error}`,
      };
    }
  }
  
  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(@Body() data: AddEditVehicleDto): Promise<SingleResponseDto<any>> {
    try {
      const createdVehicle = await this.vehiclesService.createVehicle(data);
      if(!createdVehicle){
        return {
          success: false,
          message: 'Create Vehicle failed.',
        };  
      }
      return {
        success: true,
        message: 'Vehicle Created.',
        data: { result: createdVehicle,},
      };  
    } catch (error) {
      console.log(JSON.stringify(error));
      this.logger.error("create=>", error);
      return {
        success: false,
        message: `Create Vehicle failed. ${error.message}`,
      };
    }
  }  

  @UseGuards(JwtAuthGuard)
  @Post('update')
  async update(@Query('id') id: number, @Body() data: AddEditVehicleDto): Promise<SingleResponseDto<any>> {
    try {
      const updatedVehicle = await this.vehiclesService.updateVehicle(+id, data);
      if(!updatedVehicle){
        return {
          success: false,
          message: 'Vehicle update failed.',
        };
      }
      return {
        success: true,
        message: 'Vehicle updated.',
        data: { result: updatedVehicle,},
      };  
    } catch (error) {
      this.logger.error("update=>", error);
      return {
        success: false,
        message: `Update Vehicle failed. ${error.message}`,
      };
    }
  }


  

}






