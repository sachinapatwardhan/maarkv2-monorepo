import {
  Body,
  Controller,
  Get,
  Logger,
  Post,
  Query,
  Res,
  UseGuards,
  Request,
} from '@nestjs/common';
import { Response } from 'express';
import { BillingsService } from './billings.service';
import {
  LicenceInfoDto,
  MultiResponseDto,
  RenewLicenceRequestDto,
  SingleResponseDto,
  SendRenewEmailDto,
} from '@bugz-mono/shared-dtos';
import { createReadStream } from 'fs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('billings')
export class BillingsController {
  private readonly logger = new Logger(BillingsController.name);
  constructor(private readonly billingsService: BillingsService) {}

  @UseGuards(JwtAuthGuard)
  @Get('get-licences')
  async getAllLicences(
    @Query('filters') filtersJson?: string,
    @Query('pagination') paginationJson?: string,
    @Query('propertyJson') propertyJson?: string
  ): Promise<MultiResponseDto<LicenceInfoDto>> {
    try {
      const { result, total } = await this.billingsService.getAllLicences(
        filtersJson,
        paginationJson,
        propertyJson
      );

      return {
        success: true,
        message: 'Licence(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Licences. ${error.message}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('download-licences')
  async exportLicencesExcelFile(
    @Res() res: Response,
    @Query('filters') filtersJson?: string,
    @Query('propertyJson') propertyJson?: string
  ) {
    const filePath = await this.billingsService.generateLicencesExcelFile(
      filtersJson,
      propertyJson
    );
    const stream = createReadStream(filePath);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename=renew.xlsx`);
    stream.pipe(res);
  }

  @UseGuards(JwtAuthGuard)
  @Post('SaveOrderServiceRenew')
  async saveOrderServiceRenew(
    @Request() req: any,
    @Body() dto: RenewLicenceRequestDto
  ): Promise<SingleResponseDto<any>> {
    try {
      return await this.billingsService.saveOrderServiceRenew(dto, req.user);
    } catch (error) {
      this.logger.error('SaveOrderServiceRenew=>', error);
      return {
        success: false,
        message:
          error?.response?.message || error?.message || 'Something went wrong',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('SendEmailNotification')
  async sendRenewEmail(
    @Request() req: any,
    @Body() dto: SendRenewEmailDto
  ): Promise<SingleResponseDto<any>> {
    try {
      return await this.billingsService.sendRenewEmail(dto, req.user);
    } catch (error) {
      this.logger.error('SendEmailNotification=>', error);
      return {
        success: false,
        message:
          error?.response?.message || error?.message || 'Something went wrong',
      };
    }
  }
}
