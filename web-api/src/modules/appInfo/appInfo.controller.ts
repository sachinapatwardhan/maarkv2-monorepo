import { Body, Controller, Get, Logger, Post, Query, Res, UploadedFiles, UseGuards, UseInterceptors, } from "@nestjs/common";
import { GetByIdDto, LicenceInfoDto, MultiResponseDto, SingleResponseDto, UpdateAppInfoDto } from "@bugz-mono/shared-dtos";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { AppInfoService } from "./appInfo.service";
import { FilesInterceptor } from "@nestjs/platform-express";
import { multerConfig } from "../../utils/file-upload.config";

@Controller('app')
export class AppInfoController {
  private readonly logger = new Logger(AppInfoController.name);
  constructor(private readonly appInfoService: AppInfoService) {
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<UpdateAppInfoDto>> {
    try {
      const entity = await this.appInfoService.getOne(dto);
      if (!entity) {
        return { success: false, message: 'App not found.',};
      }
      const app : UpdateAppInfoDto = {
        id: entity.id,
        appName: entity.appName,
        bundleId:entity.bundleId,
        adminUrl: entity.adminUrl,
        webAppUrl: entity.webAppUrl,
        androidId: entity.androidId,
        androidSenderId: entity.androidSenderId,
        createdBy:entity.createdBy,
        createdDate:entity.createdDate,
        imageLogo:entity.imageLogo,
        webAppHeaderLogo: entity.webAppHeaderLogo,
        webAppLoginLogo:entity.webAppLoginLogo,
        iosCertificate:entity.iosCertificate,
        iosKey:entity.iosKey,
        licenceRenewalType: entity.licenceRenewalType,
        licenceType: entity.licenceType,
        
      };
      return { success: true, message: 'App found.', data: {  result: app, },};  
    } catch (error) {
      return { success: false, message: 'error locating app.', error:error.message };
    }
  }  
    
  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(
    @Query('filters') filtersJson?: string, 
    @Query('pagination') paginationJson?: string,
    @Query('sort') sortJson?: string,
    @Query('propertyJson') propertyJson?: string,): Promise<MultiResponseDto<LicenceInfoDto>> {
    try {
      const {result,total} = await this.appInfoService.getAll(filtersJson, paginationJson,sortJson,propertyJson);
      return {
        success: true,
        message: 'Apps(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Apps.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getList')
  async getList(): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.appInfoService.getList();
      return {
        success: true,
        message: 'Apps(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Apps.',
      };
    }
  }

  @Post('update')
  @UseInterceptors(FilesInterceptor('files', 5, multerConfig)) // Handle up to 10 files
  uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() updateAppInfoDto: UpdateAppInfoDto,
  ) {
    const uploadedFiles= files.map((file) => ({
      originalName: file.originalname,
      fileName: file.filename,
      path: file.path,
    }))
    console.log('Files:', files);
    console.log('Custom Object:', updateAppInfoDto);
    return {
      message: 'Files uploaded successfully!',
      files,
      customObject: updateAppInfoDto,
    };
  }

}