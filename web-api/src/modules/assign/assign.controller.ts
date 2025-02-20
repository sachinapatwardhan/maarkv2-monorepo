import { BadRequestException, Body, Controller, Get, Logger, Post, Query, Res, UploadedFile, Request, UseGuards, UseInterceptors, } from "@nestjs/common";
import { AssignDeviceDto,  SingleResponseDto,  } from "@bugz-mono/shared-dtos";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { multerConfig } from "../../configs/file-upload.config";
import { AssignService } from "./assign.service";
import { createReadStream } from "fs";
import { Response } from 'express';
import * as XLSX from 'xlsx';

@Controller('assign')
export class AssignController {
  private readonly logger = new Logger(AssignController.name);
  constructor(private readonly assignService: AssignService) {
  }
  
  // #region SALES AGENT
    @UseGuards(JwtAuthGuard)
    @Post('assign-sales-agent')
    async assignSalesAgent(@Body() dto: AssignDeviceDto): Promise<SingleResponseDto<any>> {
      const result= await this.assignService.assignSalesAgent(dto);
      if(result.affected>0){
        return {
          success: true,
          message: `Updated ${result.affected} devices with salesAgent`,
        };
      }
      return {
        success: false,
        message: `Error updating devices with sales agent`,
      };

    }
    @UseGuards(JwtAuthGuard)
    @Get('download-assigned-sales-agent')
    async generateAssignedSalesAgentExcelFile(@Res() res: Response,@Query('filters') filtersJson?: string ) {
      const filePath = await this.assignService.generateAssignedSalesAgentExcelFile(filtersJson);
      const stream = createReadStream(filePath);
      res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',);
      res.setHeader('Content-Disposition', `attachment; filename=DevicesSalesAgent.xlsx`);
      stream.pipe(res);
    }
    @UseGuards(JwtAuthGuard)
    @Get('download-assign-sales-agent-template')
    async generateAssignSalesAgentExcelTemplate(@Res() res: Response,){
      const excelColumns = ['IMEI', 'AssignToUser'];
      const worksheet = XLSX.utils.aoa_to_sheet([excelColumns]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'DevicesSalesAgent_Template');
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="DevicesSalesAgent_Template.xlsx"');
      res.send(excelBuffer);
    }
    @UseGuards(JwtAuthGuard)
    @Post('upload-assigned-sales-agent')
    @UseInterceptors(FileInterceptor('file'))
    async importAssignSalesAgentExcelFile(@Request() req: any, @UploadedFile() file: Express.Multer.File,@Body('idApp') idApp: number,  ): Promise<SingleResponseDto<any>> {
      try {
        this.logger.error(`request made by user: ${req.user.username}`); 
        if (!file) {
          throw new BadRequestException('File is required.');
        }
        const result =await this.assignService.importAssignSalesAgentExcelFile(file,idApp); 
        if(!result){
          return {
            success: false,
            message: 'error uploading data',
          };
        }
        return {
          success: true,
          message: 'completed data upload',
          data:{ result : result}
        }
              
      } catch (error) {
        console.log(JSON.stringify(error));
        this.logger.error("uploadFile=>", error);
        return {
          success: false,
          message: `upload failed. ${error.message}`,
        };
      }
    }
  //#endregion
  
  // #region DISTRIBUTOR
    @UseGuards(JwtAuthGuard)
    @Post('assign-distributor')
    async assignDistributors(@Body() dto: AssignDeviceDto): Promise<SingleResponseDto<any>> {
      const result= await this.assignService.assignDistributor(dto);
      if(result.success){
        return {
          success: true,
          message: result.message,
        };
      }
      return {
        success: false,
        message: `Error updating devices with sales agent`,
      };
    }
    @UseGuards(JwtAuthGuard)
    @Get('download-assigned-distributor')
    async generateAssignedDistributorExcelFile(@Res() res: Response,@Query('filters') filtersJson?: string ) {
      const filePath = await this.assignService.generateAssignedDistributorExcelFile(filtersJson);
      const stream = createReadStream(filePath);
      res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',);
      res.setHeader('Content-Disposition', `attachment; filename=AgentRetailerwiseDevices.xlsx`);
      stream.pipe(res);
    }
    @UseGuards(JwtAuthGuard)
    @Get('download-assign-distributor-template')
    async generateAssignDistributorExcelTemplate(@Res() res: Response,){
      const excelColumns = ['DeviceID'];
      const worksheet = XLSX.utils.aoa_to_sheet([excelColumns]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'DevicesDistributor_Template');
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="DevicesDistributor_Template.xlsx"');
      res.send(excelBuffer);
    }
    @UseGuards(JwtAuthGuard)
    @Post('upload-assigned-distributor')
    @UseInterceptors(FileInterceptor('file'))
    async importAssignDistributorExcelFile(@Request() req: any, @UploadedFile() file: Express.Multer.File,@Body('idApp') idApp: number,@Body('idDistributor') idDistributor: number,  ): Promise<SingleResponseDto<any>> {
      try {
        this.logger.error(`request made by user: ${req.user.username}`); 
        if (!file) {
          throw new BadRequestException('File is required.');
        }
        const result =await this.assignService.importAssignDistributorExcelFile(file,idApp,idDistributor); 
        if(!result){
          return {
            success: false,
            message: 'error uploading data',
          };
        }
        return {
          success: true,
          message: 'completed data upload',
          data:{ result : result}
        }
              
      } catch (error) {
        console.log(JSON.stringify(error));
        this.logger.error("uploadFile=>", error);
        return {
          success: false,
          message: `upload failed. ${error.message}`,
        };
      }
    }
  //#endregion

  // #region AGENT RETAILER
    @UseGuards(JwtAuthGuard)
    @Post('assign-agent-retailer')
    async assignAgentRetailer(@Body() dto: AssignDeviceDto): Promise<SingleResponseDto<any>> {
      const result= await this.assignService.assignAgentRetailer(dto);
      if(result.success){
        return {
          success: true,
          message: result.message,
        };
      }
      return {
        success: false,
        message: `Error updating devices with sales agent`,
      };
    }
    @UseGuards(JwtAuthGuard)
    @Get('download-assigned-agent-retailer')
    async generateAssignedAgentRetailerExcelFile(@Res() res: Response,@Query('filters') filtersJson?: string ) {
      const filePath = await this.assignService.generateAssignedAgentRetailerExcelFile(filtersJson);
      const stream = createReadStream(filePath);
      res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',);
      res.setHeader('Content-Disposition', `attachment; filename=gpsDevices.xlsx`);
      stream.pipe(res);
    }
    @UseGuards(JwtAuthGuard)
    @Get('download-assign-agent-retailer-template')
    async generateAssignAgentRetailerExcelTemplate(@Res() res: Response,){
      const excelColumns = ['DeviceID'];
      const worksheet = XLSX.utils.aoa_to_sheet([excelColumns]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'DevicesAgentRetailer_Template');
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="DevicesAgentRetailer_Template.xlsx"');
      res.send(excelBuffer);
    }
    @UseGuards(JwtAuthGuard)
    @Post('upload-assigned-agent-retailer')
    @UseInterceptors(FileInterceptor('file'))
    async importAssignAgentRetailerExcelFile(@Request() req: any, @UploadedFile() file: Express.Multer.File,
    @Body('idApp') idApp: number,@Body('agentId') agentId: number,@Body('retailerId') retailerId: number,  ): Promise<SingleResponseDto<any>> {
      try {
        this.logger.error(`request made by user: ${req.user.username}`); 
        if (!file) {
          throw new BadRequestException('File is required.');
        }
        const result =await this.assignService.importAssignAgentRetailerExcelFile(file,idApp,agentId, retailerId); 
        if(!result){
          return {
            success: false,
            message: 'error uploading data',
          };
        }
        return {
          success: true,
          message: 'completed data upload',
          data:{ result : result}
        }
              
      } catch (error) {
        console.log(JSON.stringify(error));
        this.logger.error("uploadFile=>", error);
        return {
          success: false,
          message: `upload failed. ${error.message}`,
        };
      }
    }
  //#endregion

  




}