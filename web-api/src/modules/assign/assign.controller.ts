import { Body, Controller, Get, Logger, Post, Query, Res, UploadedFiles, UseGuards, UseInterceptors, } from "@nestjs/common";
import { AssignDeviceDto,  SingleResponseDto,  } from "@bugz-mono/shared-dtos";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { FilesInterceptor } from "@nestjs/platform-express";
import { multerConfig } from "../../configs/file-upload.config";
import { AssignService } from "./assign.service";


@Controller('assign')
export class AssignController {
  private readonly logger = new Logger(AssignController.name);
  constructor(private readonly assignService: AssignService) {
  }
  
   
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

  




}