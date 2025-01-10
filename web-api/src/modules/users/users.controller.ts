import { Body, Controller, Get, Logger, Post, Query, UseGuards,  } from '@nestjs/common';
import { CreateUserDto,   SingleResponseDto, MultiResponseDto, GetByIdDto, QueryRequestDto, UserInfoDto,  } from '@bugz-mono/shared-dtos';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';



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
  @Get('find')
  async find(
    @Query('filters') filtersJson?: string,
    @Query('sort') sortJson?: string,
    @Query('pagination') paginationJson?: string,
    @Query('joins') joinsJson?: string,
  ) : Promise<MultiResponseDto<UserInfoDto>> {
      return this.usersService.findAll(filtersJson,sortJson,paginationJson,joinsJson);
  }

  @Post('create')
  async create(@Body() dto: CreateUserDto): Promise<SingleResponseDto<UserInfoDto>> {
    return this.usersService.create(dto);
  }
  


}




