import {  Body, Controller, Get, Logger, Post, Query, UseGuards,   } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto,  } from '@bugz-mono/shared-dtos';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TblAuditLog,  } from '@bugz-mono/shared-database';
import { AuditLogService } from './auditLog.service';

@Controller('audit-log')
export class AuditLogController {
  private readonly logger = new Logger(AuditLogController.name);
  
  constructor(private readonly auditLogService: AuditLogService) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.auditLogService.getOne(dto);  
      if (!result) {
        return {
          success: false,
          message: 'AuditLog not found.',
        };
      }
      return {
        success: true,
        message: 'AuditLog found.',
        data: {
          result: result,
        },
      };  
    } catch (error) {
      this.logger.error('getOne=>', error);
      return {
        success: false,
        message: 'Error fetching AuditLog.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.auditLogService.getAll(filtersJson, paginationJson);
      return {
        success: true,
        message: 'AuditLog(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching AuditLogs.',
      };
    }
  }

    
  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(@Body() data: TblAuditLog): Promise<SingleResponseDto<any>> {
    try {
      const created = await this.auditLogService.create(data);
      if(!created){
        return {
          success: false,
          message: 'Create AuditLog failed.',
        };  
      }
      return {
        success: true,
        message: 'AuditLog Created.',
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






