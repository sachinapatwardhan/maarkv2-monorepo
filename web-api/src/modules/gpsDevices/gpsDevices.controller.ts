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
import { GpsDevicesService } from './gpsDevices.service';
import { createReadStream } from 'fs';
import { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, Multer } from 'multer';
import * as XLSX from 'xlsx';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('devices')
export class GpsDevicesController {
  private readonly logger = new Logger(GpsDevicesController.name);
  constructor(private readonly devicesService: GpsDevicesService) {}

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.devicesService.getOne(dto);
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
  async getAll(
    @Query('filters') filtersJson?: string,
    @Query('pagination') paginationJson?: string,
    @Query('sort') sortJson?: string
  ): Promise<MultiResponseDto<any>> {
    try {
      const { result, total } = await this.devicesService.getAll(
        filtersJson,
        paginationJson,
        sortJson
      );
      return {
        success: true,
        message: 'Device(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Device.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getList')
  async getList(
    @Query('idApp') idApp?: number
  ): Promise<MultiResponseDto<any>> {
    try {
      const { result, total } = await this.devicesService.getList(idApp);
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
        message: 'Error fetching Users.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll-agents-retailer-distributors')
  async getAllSalesAgents(
    @Query('filters') filtersJson?: string,
    @Query('pagination') paginationJson?: string,
    @Query('sort') sortJson?: string
  ): Promise<MultiResponseDto<any>> {
    try {
      const { result, total } =
        await this.devicesService.getAllWithSalesAgentRetailerDistributors(
          filtersJson,
          paginationJson,
          sortJson
        );
      return {
        success: true,
        message: 'Device(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Device.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('types')
  async getDeviceTypes(): Promise<MultiResponseDto<string>> {
    // return await this.devicesService.getDeviceTypes();
    try {
      const distinctTypes = await this.devicesService.getDeviceTypes();
      return {
        success: true,
        message: 'Devic Type(s) found.',
        data: {
          result: distinctTypes,
          resultCount: distinctTypes.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Device Types.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('statuses')
  async getDeviceStatuses(): Promise<MultiResponseDto<any>> {
    try {
      const distinctStatus = await this.devicesService.getDeviceStatuses();
      return {
        success: true,
        message: 'Device(s) found.',
        data: {
          result: distinctStatus,
          resultCount: distinctStatus.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Device Statuses. ${error}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(
    @Request() req,
    @Body() data: AddEditDeviceDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const createdDevice = await this.devicesService.createDevice(
        data,
        req.user.userId
      );
      if (!createdDevice) {
        return {
          success: false,
          message: 'Create Device failed.',
        };
      }
      return {
        success: true,
        message: 'Device Created.',
        data: { result: createdDevice },
      };
    } catch (error) {
      console.log(JSON.stringify(error));
      this.logger.error('create=>', error);
      return {
        success: false,
        message: `Create Device failed. ${error.message}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('update')
  async update(
    @Query('id') id: number,
    @Body() data: AddEditDeviceDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const updatedDevice = await this.devicesService.updateDevice(+id, data);
      return {
        success: true,
        message: 'Device found.',
        data: { result: updatedDevice },
      };
    } catch (error) {
      this.logger.error('update=>', error);
      return {
        success: false,
        message: 'Update Device failed.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('GetFullSimSerialByDeviceId')
  async getFullSimSerialByDeviceId(@Query('DeviceId') deviceId: string) {
    return this.devicesService.getFullSimSerialByDeviceId(deviceId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('attachSimToDevice')
  async attachSim(
    @Query('DeviceId') deviceId: string,
    @Query('SerialNo') serialNo: string
  ) {
    return this.devicesService.attachSimToDevice(serialNo, deviceId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('getSimByDeviceId')
  async getSimByDeviceId(@Query('DeviceId') imei: string) {
    const sim = await this.devicesService.getSimByDeviceId(imei);
    if (!sim) {
      return {
        success: false,
        message: 'SIM not found',
        data: null,
      };
    }
    return {
      success: true,
      message: `found SIM ${sim.serialNum} Phone# ${sim.phoneNum}`,
      data: sim,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('detachSimFromDevice')
  async detachSimFromDevice(@Query('DeviceId') deviceId: string) {
    return this.devicesService.detachSimFromDevice(deviceId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('download-excel')
  async exportDevicesExcelFile(
    @Res() res: Response,
    @Query('filters') filtersJson?: string
  ) {
    const filePath = await this.devicesService.generateDevicesExcelFile(
      filtersJson
    );
    const stream = createReadStream(filePath);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=gpsDevices.xlsx`
    );
    stream.pipe(res);
  }

  @UseGuards(JwtAuthGuard)
  @Post('upload-excel')
  @UseInterceptors(FileInterceptor('file'))
  async importDevicesExcelFile(
    @Request() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Body('deviceType') deviceType: string,
    @Body('countryId') countryId: number
  ): Promise<SingleResponseDto<any>> {
    try {
      this.logger.error(`request made by user: ${req.user.username}`);
      if (!file) {
        throw new BadRequestException('File is required.');
      }
      const result = await this.devicesService.importDevicesExcelFile(
        file,
        deviceType,
        countryId,
        req.user.username
      );
      if (!result) {
        return {
          success: false,
          message: 'error uploading data',
        };
      }
      return {
        success: true,
        message: 'completed data upload',
        data: { result: result },
      };
    } catch (error) {
      console.log(JSON.stringify(error));
      this.logger.error('uploadFile=>', error);
      return {
        success: false,
        message: `upload failed. ${error.message}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('download-template')
  async downloadDevicesTemplate(@Res() res: Response): Promise<void> {
    return await this.devicesService.generateDevicesExcelTemplate(res);
  }
}
