import { Body, Controller, Get, Logger, Post, Query, UploadedFile, UseGuards, UseInterceptors,  } from '@nestjs/common';
import { CreateUserDto,   SingleResponseDto, MultiResponseDto, GetByIdDto, QueryRequestDto, UserInfoDto, UserGeneralInfoDto,  } from '@bugz-mono/shared-dtos';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
@Controller('users')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);
  constructor(private readonly usersService: UsersService) {
  }

  @Get()
  async getData() {
    return this.usersService.getData();
  }

  @UseGuards(JwtAuthGuard)
  @Get('getOne')
  async getOne(@Query() dto: GetByIdDto): Promise<SingleResponseDto<UserInfoDto>> {
    return this.usersService.getOne(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('getGeneralInfo')
  async getGeneralInfo(@Query() dto: GetByIdDto): Promise<SingleResponseDto<UserGeneralInfoDto>> {
    return this.usersService.getGeneralInfo(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('getAll')
  async getAll(@Query('filters') filtersJson?: string, @Query('pagination') paginationJson?: string,@Query('propertyJson') propertyJson?: string,): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.usersService.getAll(filtersJson, paginationJson,propertyJson);
      return {
        success: true,
        message: 'User(s) found.',
        data: {
          result: result,
          resultCount: total,
        },
      };  
    } catch (error) {
      return {
        success: false,
        message: 'Error fetching Users.',
      };
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('create')
  async create(@Body() dto: CreateUserDto): Promise<SingleResponseDto<UserInfoDto>> {
    return this.usersService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('update-generalinfo')
  async updateGenealInfo(@Body() updateGenealInfoDto: CreateUserDto, @UploadedFile() file: Express.Multer.File,): Promise<SingleResponseDto<any>>{
    try {
        const user = {...updateGenealInfoDto, Image: file.filename, };
        const updated= this.usersService.updateUserGeneralInfo(updateGenealInfoDto);
        if(!updated){
          return {
            success:false,
            message:"Error updating general info.",
          }
        }
        return {
          success:true,
          message:"General info updated.",
          data: { result: updated}
        };
    } catch (error) {
      return {
        success: false,
        message: 'Error updating general info.',
      };
    }

     
  }

}




