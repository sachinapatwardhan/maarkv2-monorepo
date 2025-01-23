import { Body, Controller, Get, Logger, Post, Query, UploadedFiles, UseGuards, UseInterceptors,  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, UserInfoDto, UserGeneralInfoDto,  } from '@bugz-mono/shared-dtos';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { multerConfig } from '../../configs/file-upload.config';
import { FilesInterceptor } from '@nestjs/platform-express';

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
  @Post('create-general')
  @UseInterceptors(FilesInterceptor('files', 1, multerConfig)) 
  async createApp( @UploadedFiles() files: Express.Multer.File[], @Body() generalInfoDto: UserGeneralInfoDto, ) : Promise<SingleResponseDto<any>>{
    try {

      files.forEach((file) => {
        if (file.originalname===generalInfoDto.image) {
          generalInfoDto.image= file.filename;
        }
      });
      const result = await this.usersService.createGeneralInfo(generalInfoDto);
      return { success:true, message: 'User created successfully!', data:{result : result} };

    } catch (error) {
      return { success: false,  message: `Error creating User. ${error.message}`,};
    }
      
  }
    
  @UseGuards(JwtAuthGuard)
  @Post('update-general')
  @UseInterceptors(FilesInterceptor('files', 1, multerConfig)) 
  async updateApp( @UploadedFiles() files: Express.Multer.File[], @Body() generalInfoDto: UserGeneralInfoDto, ) : Promise<SingleResponseDto<any>>{
    try {

      files.forEach((file) => {
        if (file.originalname===generalInfoDto.image) {
          generalInfoDto.image = file.filename;
        }
      });
      this.logger.error('updated file name:', generalInfoDto.image);
      this.logger.error('expected userID:', generalInfoDto.id);
      const result = await this.usersService.updateGeneralInfo(generalInfoDto);
      return { success:true, message: 'User updated successfully!', data:{result : result} };

    } catch (error) {
      return { success: false,  message: `Error updating User. ${error.message}`,};
    }
      
  }


  @UseGuards(JwtAuthGuard)
  @Post('update-info')
  async updateUserInfo( @Body() userInfoDto: UserInfoDto, ) : Promise<SingleResponseDto<any>>{
    try {
      const result = await this.usersService.updateUserInfo(userInfoDto);
      return { success:true, message: 'User updated successfully!', data:{result : result} };
    } catch (error) {
      return { success: false,  message: `Error updating User. ${error.message}`,};
  }
      
  }

  // @UseGuards(JwtAuthGuard)
  // @Post('create')
  // async create(@Body() dto: CreateUserDto): Promise<SingleResponseDto<UserInfoDto>> {
  //   return this.usersService.create(dto);
  // }

  // @UseGuards(JwtAuthGuard)
  // @Post('update-generalinfo')
  // async updateGenealInfo(@Body() updateGenealInfoDto: CreateUserDto, @UploadedFile() file: Express.Multer.File,): Promise<SingleResponseDto<any>>{
  //   try {
  //       const user = {...updateGenealInfoDto, Image: file.filename, };
  //       const updated= this.usersService.updateUserGeneralInfo(updateGenealInfoDto);
  //       if(!updated){
  //         return {
  //           success:false,
  //           message:"Error updating general info.",
  //         }
  //       }
  //       return {
  //         success:true,
  //         message:"General info updated.",
  //         data: { result: updated}
  //       };
  //   } catch (error) {
  //     return {
  //       success: false,
  //       message: 'Error updating general info.',
  //     };
  //   }

     
  // }

}




