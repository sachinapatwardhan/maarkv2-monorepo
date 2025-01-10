import { Body,Controller,Get,Logger,Post, UseGuards,Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthRefreshTokensDto, LoginRequestDto,  LoginResponseDto,  SingleResponseDto } from '@bugz-mono/shared-dtos';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { IBugzStandardResponse } from '@bugz-mono/shared-interfaces';
import { extractJwtFromAuthHeader } from 'web-api/src/services/utilities';
  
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
   
    // @Post('refreshTokens')
    // async refreshTokens( @Req() req: Request, @Body() dto: AuthRefreshTokensDto,): Promise<SingleResponseDto<{accessToken: string;}>> {
    //   const jwtToken = extractJwtFromAuthHeader(req.get('Authorization'));
    //   const accessToken = await this.authService.refreshTokens({ jwtToken: jwtToken, dto: dto, });
  
    //   return {
    //     success: true,
    //     message: 'Tokens refreshed.',
    //     data: {
    //       accessToken: accessToken,
    //     },
    //   };
    // }
    
    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Request() req) {
        return req.user;
    }

    // @UseGuards(JwtAuthGuard)
    // @Post('logout')
    // async logout(@Request() req) {
    //   return req.logout();
    // }
  
  }
  