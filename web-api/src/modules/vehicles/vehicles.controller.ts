import {
  Body,
  Controller,
  Get,
  Logger,
  Post,
  Query,
  UseGuards,
  Request,
  Res,
  ParseIntPipe,
} from '@nestjs/common';
import {
  SingleResponseDto,
  MultiResponseDto,
  GetByIdDto,
  VehicleGeneralInfoDto,
  VehicleDetailInfoDto,
  VehicleRenewalDto,
} from '@bugz-mono/shared-dtos';
import { VehiclesService } from './vehicles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Response } from 'express';
import * as XLSX from 'xlsx';
import { createReadStream } from 'fs';

@Controller('vehicles')
export class VehiclesController {
  private readonly logger = new Logger(VehiclesController.name);

  constructor(private readonly vehiclesService: VehiclesService) {}

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.vehiclesService.getOne(dto);
      if (!result) {
        return { success: false, message: 'Vehicle not found.' };
      }
      return {
        success: true,
        message: 'Vehicle found.',
        data: { result: result },
      };
    } catch (error) {
      this.logger.error('getOne=>', error);
      return { success: false, message: 'Error fetching Vehicle.' };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(
    @Query('filters') filtersJson?: string,
    @Query('pagination') paginationJson?: string
  ): Promise<MultiResponseDto<any>> {
    try {
      const { result, total } = await this.vehiclesService.getAll(
        filtersJson,
        paginationJson
      );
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
  @Get('vehicle-types')
  async getVehicelTypes(): Promise<MultiResponseDto<any>> {
    try {
      const vehicleTypes = await this.vehiclesService.getVehicleTypes();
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
        message: `Error fetching Vehicle Types ${error}`,
      };
    }
  }

  //#region GENERAL INFO
  @UseGuards(JwtAuthGuard)
  @Get('getGeneralInfo')
  async getGeneralInfo(
    @Query() dto: GetByIdDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const generalInfo = await this.vehiclesService.getGeneralInfo(dto.id);
      if (!generalInfo) {
        return { success: false, message: 'Vehicle not found.' };
      }
      return {
        success: true,
        message: 'Vehicle found.',
        data: { result: generalInfo },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error creating Vehicle.`,
        error: error,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('createGeneralInfo')
  async createGeneralInfo(
    @Request() req: any,
    @Body() generalInfoDto: VehicleGeneralInfoDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.vehiclesService.createGeneralInfo(
        generalInfoDto,
        req.user.userId
      );
      return {
        success: true,
        message: 'Vehicle created successfully!',
        data: { result: result },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error creating Vehicle. ${error.message}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('updategGeneralInfo')
  async updategGeneralInfo(
    @Body() generalInfoDto: VehicleGeneralInfoDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.vehiclesService.updateGeneralInfo(
        generalInfoDto
      );
      return {
        success: true,
        message: 'Vehicle updated successfully!',
        data: { result: result },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error updating Vehicle. ${error.message}`,
      };
    }
  }
  //#endregion

  //#region VEHICLE DETAIL
  @UseGuards(JwtAuthGuard)
  @Get('getDetails')
  async getDetails(@Query() dto: GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.vehiclesService.getVehicleDetails(dto.id);
      if (!result) {
        return { success: false, message: 'Vehicle details not found.' };
      }
      return {
        success: true,
        message: 'Vehicle details found.',
        data: { result: result },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error fetcing Vehicle details.`,
        error: error,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('updateDetails')
  async updateDetails(
    @Request() req: any,
    @Body() dto: VehicleDetailInfoDto
  ): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.vehiclesService.updateVehicleDetails(
        dto,
        req.user.userId
      );
      return {
        success: true,
        message: 'Vehicle updated successfully!',
        data: { result: result },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error updating Vehicle. ${error.message}`,
      };
    }
  }

  //#endregion

  @UseGuards(JwtAuthGuard)
  @Post('updateRenewalDate')
  async updateRenewalDate(
    @Request() req: any,
    @Body() dto: VehicleRenewalDto
  ): Promise<SingleResponseDto<any>> {
    try {
      this.logger.error('dto renewal: ', JSON.stringify(dto));
      const result = await this.vehiclesService.updateVehicleRenewalDate(
        dto,
        req.user.userId
      );
      return {
        success: true,
        message: 'Vehicle updated successfully!',
        data: { result: result },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error updating Vehicle. ${error.message}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('GetAllVehicleExpirebyUser')
  async getAllVehicleExpirebyUser(
    @Query('idUser', ParseIntPipe) idUser: number
  ): Promise<MultiResponseDto<any>> {
    try {
      const result = await this.vehiclesService.getAllVehicleExpireByUser(
        idUser
      );
      return {
        success: true,
        message: 'Licence Expired Vehicle by user',
        data: { result: result, resultCount: result.length },
      };
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Licence Expired Vehicle by user ${error.message}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('delete-vehicle')
  async deleteVehicle(
    @Request() req: any,
    @Query('vehicleId') vehicleId: number
  ): Promise<any> {
    this.logger.error('user object in Request:', vehicleId);
    return await this.vehiclesService.deleteVehicle(req.user.userId, vehicleId);
  }

  //#region MANAGE EXCEL IMPORT/EXPORT
  @UseGuards(JwtAuthGuard)
  @Get('download-vehicles')
  async downloadVehicles(
    @Res() res: Response,
    @Query('filters') filtersJson?: string
  ) {
    const filePath = await this.vehiclesService.generateVehiclesExcelFile(
      filtersJson
    );
    const stream = createReadStream(filePath);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename=vehicles.xlsx`);
    stream.pipe(res);
  }
  // @UseGuards(JwtAuthGuard)
  // @Get('download-vehicle-template')
  // async generateVehiclesExcelTemplate(@Res() res: Response,){
  //   const excelColumns = ['IMEI', 'AssignToUser'];
  //   const worksheet = XLSX.utils.aoa_to_sheet([excelColumns]);
  //   const workbook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, 'DevicesSalesAgent_Template');
  //   const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
  //   res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  //   res.setHeader('Content-Disposition', 'attachment; filename="DevicesSalesAgent_Template.xlsx"');
  //   res.send(excelBuffer);
  // }
  // @UseGuards(JwtAuthGuard)
  // @Post('upload-vehicles')
  // @UseInterceptors(FileInterceptor('file'))
  // async importAssignSalesAgentExcelFile(@Request() req: any, @UploadedFile() file: Express.Multer.File,@Body('idApp') idApp: number,  ): Promise<SingleResponseDto<any>> {
  //   try {
  //     this.logger.error(`request made by user: ${req.user.username}`);
  //     if (!file) {
  //       throw new BadRequestException('File is required.');
  //     }
  //     const result =await this.assignService.importAssignSalesAgentExcelFile(file,idApp);
  //     if(!result){
  //       return {
  //         success: false,
  //         message: 'error uploading data',
  //       };
  //     }
  //     return {
  //       success: true,
  //       message: 'completed data upload',
  //       data:{ result : result}
  //     }

  //   } catch (error) {
  //     console.log(JSON.stringify(error));
  //     this.logger.error("uploadFile=>", error);
  //     return {
  //       success: false,
  //       message: `upload failed. ${error.message}`,
  //     };
  //   }
  // }

  //#endregion
}
