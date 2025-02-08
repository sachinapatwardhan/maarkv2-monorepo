import { Body, Controller, Get, Logger, Post, Query, Res, UploadedFiles, UseGuards, UseInterceptors, } from "@nestjs/common";
import { AppLoginSelectDto, GetByIdDto, LicenceInfoDto, MultiResponseDto, SingleResponseDto, UpdateAppInfoDto, UrlAppInfoDto } from "@bugz-mono/shared-dtos";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { AppInfoService } from "./appInfo.service";
import { FilesInterceptor } from "@nestjs/platform-express";
import { multerConfig } from "../../configs/file-upload.config";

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
      if (!entity) {  return { success: false, message: 'App not found.',}; }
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
    @Query('propertyJson') propertyJson?: string,): Promise<MultiResponseDto<any>> {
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
  @Get('login-select')
  async getLoginSelect(
    ): Promise<MultiResponseDto<any>> {
    try {
      const result = await this.appInfoService.getLoginSelect();
      return {
        success: true,
        message: 'found Apps.',
        result: result,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Apps.',
      };
    }
  }

  @Get('getUrl')
  async getByUrl(@Query() url: string): Promise<SingleResponseDto<UrlAppInfoDto>>{
    try {
      return await this.appInfoService.getByUrl(url);
    } catch (error) {
      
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
        message: `Error fetching Apps. ${error.message}`,
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('create')
  @UseInterceptors(FilesInterceptor('files', 5, multerConfig)) // Handle up to 5 files
  async createApp( @UploadedFiles() files: Express.Multer.File[], @Body() appInfoDto: UpdateAppInfoDto, ) : Promise<SingleResponseDto<any>>{
    try {

      files.forEach((file) => {
        if (file.originalname===appInfoDto.imageLogo) {
          appInfoDto.imageLogo= file.filename;
        }
        if (file.originalname===appInfoDto.webAppLoginLogo) {
          appInfoDto.webAppLoginLogo= file.filename;
        }
        if (file.originalname===appInfoDto.webAppHeaderLogo) {
          appInfoDto.webAppHeaderLogo= file.filename;
        }
        if (file.originalname===appInfoDto.iosCertificate) {
          appInfoDto.iosCertificate= file.filename;
        }
        if (file.originalname===appInfoDto.iosKey) {
          appInfoDto.iosKey= file.filename;
        }
      });
      const { id, ...updateData } = appInfoDto; 
      const result = await this.appInfoService.createAppInfo(updateData);
      return { success:true, message: 'App created successfully!', data:{result : result} };

    } catch (error) {
      return { success: false,  message: `Error creating App. ${error.message}`,};
    }
      
  }

  @UseGuards(JwtAuthGuard)
  @Post('update')
  @UseInterceptors(FilesInterceptor('files', 5, multerConfig)) // Handle up to 5 files
  async updateApp( @UploadedFiles() files: Express.Multer.File[], @Body() appInfoDto: UpdateAppInfoDto, ) : Promise<SingleResponseDto<any>>{
    try {

      files.forEach((file) => {
        if (file.originalname===appInfoDto.imageLogo) {
          appInfoDto.imageLogo= file.filename;
        }
        if (file.originalname===appInfoDto.webAppLoginLogo) {
          appInfoDto.webAppLoginLogo= file.filename;
        }
        if (file.originalname===appInfoDto.webAppHeaderLogo) {
          appInfoDto.webAppHeaderLogo= file.filename;
        }
        if (file.originalname===appInfoDto.iosCertificate) {
          appInfoDto.iosCertificate= file.filename;
        }
        if (file.originalname===appInfoDto.iosKey) {
          appInfoDto.iosKey= file.filename;
        }
      });

      const result = await this.appInfoService.updateAppInfo(appInfoDto.id,appInfoDto);
      return { success:true, message: 'App updated successfully!', data:{result : result} };

    } catch (error) {
      return { success: false,  message: `Error updating App. ${error.message}`,};
    }
      
  }



}