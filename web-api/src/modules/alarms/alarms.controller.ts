/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {  Controller, Get,  Logger,  Query, Res, UseGuards,   } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto,  } from '@bugz-mono/shared-dtos';
import { AlarmsService } from './alarms.service';
import { createReadStream } from 'fs';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('alarms')
export class AlarmsController {
  private readonly logger = new Logger(AlarmsController.name);
  constructor(private readonly alarmsService: AlarmsService) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.alarmsService.getOne(dto);  
      if (!result) {
        return {
          success: false,
          message: 'Alarm not found.',
        };
      }
      return {
        success: true,
        message: 'Alarm found.',
        data: {
          result: result,
        },
      };  
    } catch (error) {
      this.logger.error('getOne=>', error);
      return {
        success: false,
        message: 'Error fetching Alarm.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,@Query('joins') joinsJson?: string): Promise<MultiResponseDto<any>> {
    try {

      const {result,total} = await this.alarmsService.getAll(filtersJson, paginationJson,joinsJson);
      return {
        success: true,
        message: 'Alarm(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Alarm.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('download-excel')
  async downloadExcel(@Res() res: Response,@Query('filters') filtersJson?: string ) {
    const filePath = await this.alarmsService.generateExcelFile(filtersJson);
    const stream = createReadStream(filePath);
    res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',);
    res.setHeader('Content-Disposition', `attachment; filename=gpsDevices.xlsx`);
    stream.pipe(res);
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('alarm-codes')
  async getAlarmCodes() : Promise<MultiResponseDto<any>> {
    try {
      const distinctCodes = await this.alarmsService.getAlarmCodes();
      return {
        success: true,
        message: 'Alarm Code(s) found.',
        data: {
          result: distinctCodes,
          resultCount: distinctCodes.length,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Alarm Codes. ${error}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('gps-positionings')
  async getGpsPositionings() : Promise<MultiResponseDto<any>> {
    try {
      const distinctPositionings = await this.alarmsService.getGpsPositioning();
      return {
        success: true,
        message: 'GPS Positioning(s) found.',
        data: {
          result: distinctPositionings,
          resultCount: distinctPositionings.length,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Gps Positionings. ${error}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('statuses')
  async getStatus() : Promise<MultiResponseDto<any>> {
    try {
      const distinctStatus = await this.alarmsService.getStatus();
      return {
        success: true,
        message: 'Status(s) found.',
        data: {
          result: distinctStatus,
          resultCount: distinctStatus.length,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Status list. ${error}`,
      };
    }
  }




  
}






