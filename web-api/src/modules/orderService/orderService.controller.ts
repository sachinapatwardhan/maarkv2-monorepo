/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Request,
  Logger,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  SingleResponseDto,
  MultiResponseDto,
  GetByIdDto,
  AddEditDeviceDto,
} from '@bugz-mono/shared-dtos';
import { createReadStream } from 'fs';
import { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, Multer } from 'multer';
import * as XLSX from 'xlsx';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrderServiceService } from './orderService.service';

@Controller('orders')
export class OrderServiceController {
  private readonly logger = new Logger(OrderServiceController.name);
  constructor(private readonly orderServiceService: OrderServiceService) {}

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(
    @Query('filters') filtersJson?: string,
    @Query('pagination') paginationJson?: string,
    @Query('sort') sortJson?: string
  ): Promise<MultiResponseDto<any>> {
    try {
      const { result, total } = await this.orderServiceService.getAll(
        filtersJson,
        paginationJson,
        sortJson
      );
      return {
        success: true,
        message: 'Order Service(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Order Service.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('statuses')
  async getOrderServiceStatuses(): Promise<MultiResponseDto<any>> {
    try {
      const distinctStatus =
        await this.orderServiceService.getOrderServiceStatuses();
      return {
        success: true,
        message: 'Order Service(s) found.',
        data: {
          result: distinctStatus,
          resultCount: distinctStatus.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Order Service Statuses. ${error}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('download-excel')
  async exportDevicesExcelFile(
    @Res() res: Response,
    @Query('filters') filtersJson?: string
  ) {
    const filePath = await this.orderServiceService.generateOrdersExcelFile(
      filtersJson
    );
    const stream = createReadStream(filePath);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=orderService.xlsx`
    );
    stream.pipe(res);
  }
}
