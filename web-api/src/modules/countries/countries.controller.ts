/* eslint-disable @typescript-eslint/no-explicit-any */
import { Controller, Get, Logger, UseGuards, } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, } from '@bugz-mono/shared-dtos';
import { CountriesService } from './countries.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('countries')
export class CountriesController {
  private readonly logger = new Logger(CountriesController.name);

  constructor(private readonly countriesService: CountriesService) {
  }

  @Get()
  async getData() {
    return 'hello!! Countries API';
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(dto:GetByIdDto): Promise<SingleResponseDto<any>> {
    try {
      const entity = await this.countriesService.getOne(dto);
      if (!entity) {
        return {
          success: false,
          message: 'Country not found.',
        };
      }
      return {
        success: true,
        message: 'Country found.',
        data: {
          result: { id: entity.id, name: entity.country},
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: `Error fetching Country. ${error}`,
      };  
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll() : Promise<MultiResponseDto<{id:number,name:string}>> {
      return await this.countriesService.getAll();
  }
}


