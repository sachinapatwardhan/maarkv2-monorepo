/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Body, Controller, Get,  Logger, Post, Query, Res,  UseGuards,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto,  TelCompanyInfoDto,  } from '@bugz-mono/shared-dtos';
import { TelCompanyService } from './telCompany.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FlexiroamService } from './flexiroam.service';

@Controller('telco')
export class TelCompanyController {
  private readonly logger = new Logger(TelCompanyController.name);
  constructor(
    private readonly telCompanyService: TelCompanyService,
    private readonly flexiroamService :FlexiroamService,
  ) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const result = await this.telCompanyService.getOne(dto);  
      if (!result) {
        return {
          success: false,
          message: 'Tel. company not found.',
        };
      }
      return {
        success: true,
        message: 'Tel. company found.',
        data: {
          result: result,
        },
      };  
    } catch (error) {
      this.logger.error('getOne=>', error);
      return {
        success: false,
        message: 'Error fetching Tel. company.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,@Query('sort') sortJson?: string,): Promise<MultiResponseDto<any>> {
    try {

      const {result,total} = await this.telCompanyService.getAll(filtersJson, paginationJson,sortJson);
      return {
        success: true,
        message: 'Tel. Company(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Tel. companies.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getList')
  async getList(): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.telCompanyService.getList();
      return {
        success: true,
        message: 'Tel. Company(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Tel. companies',
      };
    }
  }
 
  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(@Body() data: TelCompanyInfoDto): Promise<SingleResponseDto<any>> {
    try {
      const createdCompany = await this.telCompanyService.createTelCompany(data);
      if(!createdCompany){
        return {
          success: false,
          message: 'Create Tel. company failed.',
        };  
      }
      return {
        success: true,
        message: 'Tel. company Created.',
        data: { result: createdCompany,},
      };  
    } catch (error) {
      console.log(JSON.stringify(error));
      this.logger.error("create=>", error);
      return {
        success: false,
        message: `Create Tel. Company failed. ${error.message}`,
      };
    }
  }  


  @UseGuards(JwtAuthGuard)
  @Post('update')
  async update(@Body() data: TelCompanyInfoDto): Promise<SingleResponseDto<any>> {
    try {
      const updatedCompany = await this.telCompanyService.updateTelCompany(data);
      return {
        success: true,
        message: 'Tel. company updated.',
        data: { result: updatedCompany,},
      };  
    } catch (error) {
      this.logger.error("update=>", error);
      return {
        success: false,
        message: 'Update Tel. company failed.',
      };
    }
  }

  @Get('flexiroam-subscriptions')
  async getFlexiroamSubscriptions(@Query('apikey') apikey?: string,) {
    return this.flexiroamService.getSubscriptions(apikey);
  }
  



}






