import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Request,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  CreateDeviceAssignmentDto,
  DeviceAssignmentListQueryDto,
  MultiResponseDto,
  SingleResponseDto,
} from '@bugz-mono/shared-dtos';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DeviceAssignmentsService } from './device-assignments.service';
import { Response } from 'express';

@Controller('device-assignments')
@UseGuards(JwtAuthGuard)
export class DeviceAssignmentsController {
  constructor(
    private readonly deviceAssignmentsService: DeviceAssignmentsService
  ) {}

  @Get('devices')
  async getDevices(
    @Request() req: any,
    @Query() query: DeviceAssignmentListQueryDto
  ): Promise<MultiResponseDto<any>> {
    const { result, total } = await this.deviceAssignmentsService.getDevices(
      query,
      req.user
    );
    return {
      success: true,
      message: 'Device assignments fetched.',
      data: {
        result,
        resultCount: total,
      },
    };
  }

  @Get('agents/autocomplete')
  async autocompleteAgents(
    @Request() req: any,
    @Query('search') search?: string,
    @Query('appId') appId?: string,
    @Query('appName') appName?: string
  ): Promise<MultiResponseDto<any>> {
    const { result, total } =
      await this.deviceAssignmentsService.autocompleteAgents(
        {
          search,
          appId: appId ? Number(appId) : undefined,
          appName,
        },
        req.user
      );

    return {
      success: true,
      message: 'Sales agents fetched.',
      data: {
        result,
        resultCount: total,
      },
    };
  }

  @Post()
  async assignDevice(
    @Request() req: any,
    @Body() dto: CreateDeviceAssignmentDto
  ): Promise<SingleResponseDto<any>> {
    const result = await this.deviceAssignmentsService.assignDevice(dto, req.user);
    return {
      success: true,
      message: 'Device assigned successfully.',
      data: {
        result,
      },
    };
  }

  @Delete(':deviceId/agent/:agentId')
  async unassignDevice(
    @Request() req: any,
    @Param('deviceId') deviceId: string,
    @Param('agentId') agentId: string,
    @Query('appId') appId?: string
  ): Promise<SingleResponseDto<any>> {
    const result = await this.deviceAssignmentsService.unassignDevice(
      {
        deviceId,
        agentId: Number(agentId),
        appId: appId ? Number(appId) : undefined,
      },
      req.user
    );
    return {
      success: true,
      message: 'Device unassigned successfully.',
      data: {
        result,
      },
    };
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  async importAssignments(
    @Request() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Body('appId') appId?: string,
    @Body('appName') appName?: string
  ): Promise<SingleResponseDto<any>> {
    if (!file) {
      throw new BadRequestException('File is required.');
    }

    const result = await this.deviceAssignmentsService.importAssignments(
      file,
      {
        appId: appId ? Number(appId) : undefined,
        appName,
      },
      req.user
    );

    return {
      success: true,
      message: 'Import completed.',
      data: {
        result,
      },
    };
  }

  @Get('import/template')
  async downloadTemplate(@Res() res: Response) {
    const fileBuffer = await this.deviceAssignmentsService.generateTemplate();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="AssignDeviceTemplate.xlsx"'
    );
    res.send(fileBuffer);
  }
}
