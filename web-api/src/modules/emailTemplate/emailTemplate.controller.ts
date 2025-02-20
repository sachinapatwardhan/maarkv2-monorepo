import {  Body, Controller, Get, Logger,  Put, Query, UseGuards,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto,  UpdateSimDetailDto,  } from '@bugz-mono/shared-dtos';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EmailTemplateService } from './emailTemplate.service';


@Controller('mail-template')
export class EmailTemplateController {
  private readonly logger = new Logger(EmailTemplateController.name);
  constructor(private readonly emailTemplateService: EmailTemplateService) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const entity = await this.emailTemplateService.getOne(dto);
      if (!entity) {
        return {
          success: false,
          message: 'SIM not found.',
        };
      }
      return {
        success: true,
        message: 'SIM found.',
        data: {
          result: entity,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'SIM details not found.',
      };
    }
    
  }
  
  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,): Promise<MultiResponseDto<any>> {
    try {
      const { result, total} = await this.emailTemplateService.getAll(filtersJson, paginationJson);
      if(!result){
        return {
          success: true,
          message: 'no details found.',
        };
      }
      return {
        success: true,
        message: 'sim details found.',
        data: { result: result, resultCount: total, },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching sim details.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getList')
  async getList(@Query('filters') filtersJson?: string, ): Promise<MultiResponseDto<any>> {
    try {
      const { result, total }= await this.emailTemplateService.getList(filtersJson);
      if(!result){
        return {
          success: true,
          message: 'no details found.',
        };
      }
      return {
        success: true,
        message: 'sim details found.',
        data: { result: result, resultCount: total, },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching sim details.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Put('update')
  async updateSimDetail( @Query('id') id: number, @Body() updateDto: UpdateSimDetailDto,): Promise<SingleResponseDto<any>> {
    try {
      const updatedSim= await this.emailTemplateService.updateSimDetail(+id, updateDto);
      if (!updatedSim) {
        return {
          success: false,
          message: 'SIM details not updated.',
        };
      }
      return {
        success: true,
        message: 'Sim details updated.',
        data: { result: updatedSim, },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error updating sim details.',
      };
    }
  }
 
}




