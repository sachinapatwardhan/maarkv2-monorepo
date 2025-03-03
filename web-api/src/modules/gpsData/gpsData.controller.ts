/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {  BadRequestException, Body, Controller, Get, Request, HttpStatus, Logger, Post, Query, Res, UploadedFile, UseGuards, UseInterceptors, Param,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, AddEditDeviceDto, UploadDeviceDto,  } from '@bugz-mono/shared-dtos';
import { GpsDataService } from './gpsData.service';
import { createReadStream } from 'fs';
import { Response } from 'express';
import { FileInterceptor, } from '@nestjs/platform-express';
import { diskStorage, Multer } from 'multer'; 
import * as XLSX from 'xlsx';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('gps')
export class GpsDataController {
  private readonly logger = new Logger(GpsDataController.name);
  constructor(private readonly dataService: GpsDataService) {
  }

  @Get('getDeviceLocation')
  async getDeviceLocation(@Query() deviceId:string): Promise<SingleResponseDto<any>> {
    try {
      this.logger.error('query param :', deviceId);
      const result = await this.dataService.getDeviceLocation(deviceId);  
      if (!result) {
        return {
          success: false,
          message: 'device location not found.',
        };
      }
      return {
        success: true,
        message: 'device location found.',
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
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.dataService.getOne(dto);  
      if (!result) {
        return {
          success: false,
          message: 'Device not found.',
        };
      }
      return {
        success: true,
        message: 'Device found.',
        data: {
          result: result,
        },
      };  
    } catch (error) {
      this.logger.error('getOne=>', error);
      return {
        success: false,
        message: 'Error fetching Device.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,@Query('sort') sortJson?: string,): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.dataService.getAll(filtersJson, paginationJson,sortJson);
      return {
        success: true,
        message: 'gps data found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching gps data.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('by-device')
  async getDataByDevice(
    @Query('deviceId') deviceId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    try {
      // const start = new Date(startDate);
      // const end = new Date(endDate);
      let start = new Date();
      let end = new Date();
      if (!startDate) {
        start.setDate(start.getDate() - 1); // Set startDate to yesterday
      }
      if (!endDate) {
        let end = new Date(); // Set endDate to today
      }
      const data= await this.dataService.getDataBetweenDates(deviceId, start, end);
      return {
        success: true,
        message: "Device's data found.",
        data: {
          result: data,
          resultCount: data.length,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Device Data.',
      };
    }

  }

  @Get('latest/:deviceId')
  async getLatestLocation(@Param('deviceId') deviceId: string): Promise<SingleResponseDto<any> | null> {
    try {
      const gpsData = await this.dataService.getLatestLocation(deviceId);
      if(gpsData){
        return {
          success:true, 
          message:'latest location fetched',
          data :{
            result: gpsData
          }
        };
      }
      return {
        success: false, 
        message: 'location fetch failed',
        error: 'location fetch failed',
      };
    } catch (error) {
      return {
        success: false, 
        message: 'location fetch failed',
        error: error,
      };
    }
  }
  

}






