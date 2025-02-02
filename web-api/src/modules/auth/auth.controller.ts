import { Body,Controller,Get,Logger,Post, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthRefreshTokenDto, LoginRequestDto,  LoginResponseDto,  SingleResponseDto } from '@bugz-mono/shared-dtos';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Request } from 'express';
  @Controller('auth')
  export class AuthController {
    private readonly logger = new Logger(AuthController.name);
  
    constructor(
      private readonly authService: AuthService,
    ) {

    }
  
    // @UseGuards(LocalAuthGuard)
    @Post('login')
    async login(@Body() dto: LoginRequestDto): Promise<SingleResponseDto<LoginResponseDto|null>> {
      return await this.authService.login(dto);
    }
   

  @Post('refresh-token')
  async refreshToken(@Body() dto: AuthRefreshTokenDto) {
    console.log('');
    return this.authService.refreshToken(dto.id, dto.refreshToken);
  }
    
    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Req() req) {
        return req.user;
    }

    // @UseGuards(JwtAuthGuard)
    // @Post('logout')
    // async logout(@Request() req) {
    //   return req.logout();
    // }
  
  }
  