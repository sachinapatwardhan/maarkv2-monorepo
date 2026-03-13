import { Body, Controller, Get, Logger, Post, Query, UploadedFiles, UseGuards, UseInterceptors,Request  } from '@nestjs/common';
import { SingleResponseDto, MultiResponseDto, GetByIdDto, UserInfoDto, UserGeneralInfoDto, ChangePasswordDto,  } from '@bugz-mono/shared-dtos';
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
    try {
      const user= await this.usersService.getGeneralInfo(dto.id);
      if(!user)
      {
        return {success: false, message: 'failed to load user'};
      }
      return {success: true, message: 'User found.',data: { result: user,},
      };  
    } catch (error) {
      return {success: false, message: 'Error finding User',error:error};
    }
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
  @Get('get-customers')
  async getAllCustomers(@Query('idApp') idApp?: number): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.usersService.getAllCustomers(idApp);
      return {
        success: true,
        message: 'Customer(s) found.',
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
  @Get('get-sales-agents')
  async getAllSalesAgents(
    @Query('idApps') idApps?: string
  ): Promise<MultiResponseDto<any>> {
    try {
      // parse comma-separated list into number array
      let apps: number[] | undefined;
      if (idApps) {
        apps = idApps.split(',').map((s) => Number(s.trim())).filter((n) => !isNaN(n));
      }
      const {result,total} = await this.usersService.getAllSalesAgents(apps);
      return {
        success: true,
        message: 'Sales Agent(s) found.',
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
  @Get('get-distributors')
  async getAllDistributors(): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.usersService.getAllDistributors();
      return {
        success: true,
        message: 'Sales Agent(s) found.',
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
  @Get('get-agent-retailers')
  async getAllAgentRetailers(): Promise<MultiResponseDto<any>> {
    try {
      const {result,total} = await this.usersService.getAllAgentRetailers();
      return {
        success: true,
        message: 'Sales Agent(s) found.',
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
  async createGeneralInfo(@Request() req: any, @Body() generalInfoDto: UserGeneralInfoDto, ) : Promise<SingleResponseDto<any>>{
    try {
      const result = await this.usersService.createGeneralInfo(generalInfoDto,req.user.userId);
      return { success:true, message: 'User created successfully!', data:{result : result} };
    } catch (error) {
      return { success: false,  message: `Error creating User. ${error.message}`,};
    }
      
  }
    
  @UseGuards(JwtAuthGuard)
  @Post('update-general')
  async updateGeneralInfo(@Body() generalInfoDto: UserGeneralInfoDto, ) : Promise<SingleResponseDto<any>>{
    try {
      const result = await this.usersService.updateGeneralInfo(generalInfoDto);
      return { success:true, message: 'User updated successfully!', data:{result : result} };

    } catch (error) {
      return { success: false,  message: `Error updating User. ${error.message}`,};
    }
      
  }

  @UseGuards(JwtAuthGuard)
  @Post('update-info')
  async updateUserInfo(@Body() userInfoDto: UserInfoDto, ) : Promise<SingleResponseDto<any>>{
    try {
      const result = await this.usersService.updateUserInfo(userInfoDto);
      return { success:true, message: 'User updated successfully!', data:{result : result} };
    } catch (error) {
      return { success: false,  message: `Error updating User. ${error.message}`,};
  }
      
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  async changePassword(@Request() req: any,@Body() dto: ChangePasswordDto, ) : Promise<any>{
    return await this.usersService.ChangePasswordRequest(dto, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('delete-customer')
  async deleteCustomer(@Request() req: any,@Query('userId') userId: number) : Promise<any>{
    return await this.usersService.deleteCustomer(req.user.userId,userId);
  }


  

}




