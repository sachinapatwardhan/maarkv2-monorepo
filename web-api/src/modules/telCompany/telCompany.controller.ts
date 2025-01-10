import { Controller, Get, Logger, Param, Query, UseGuards,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, TelCompanyInfoDto, } from '@bugz-mono/shared-dtos';
import { TelCompanyService } from './telCompany.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('telcompany')
export class TelCompanyController {
  private readonly logger = new Logger(TelCompanyController.name);

  constructor(private readonly telCompanyService: TelCompanyService) {
  }

  @Get()
  async getData() {
    return this.telCompanyService.getData();
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Param() dto: GetByIdDto): Promise<SingleResponseDto<TelCompanyInfoDto>> {
    return this.telCompanyService.getOne(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll() : Promise<MultiResponseDto<TelCompanyInfoDto>> {
      return await this.telCompanyService.getAll();
  }
}


