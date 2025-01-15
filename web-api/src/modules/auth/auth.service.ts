import { LoginRequestDto, LoginResponseDto, SingleResponseDto } from '@bugz-mono/shared-dtos';
import { Injectable, Logger, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { Tbluserinformation } from '@bugz-mono/shared-database';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private configService : ConfigService,
    private jwtService: JwtService,
    private userService : UsersService) {

    }
  
  async generateTokens(user: Tbluserinformation) {
      const jwtExpiration = this.configService.get<string>('JWT_EXPIRATION', '1h');
      if (!jwtExpiration || (!isNaN(Number(jwtExpiration)) && Number(jwtExpiration) <= 0)) {
          throw new Error(`Invalid JWT_EXPIRATION value: ${jwtExpiration}`);
      }
      const refreshExpiration = this.configService.get<string>('JWT_EXPIRATION', '1h');
      if (!refreshExpiration || (!isNaN(Number(refreshExpiration)) && Number(refreshExpiration) <= 0)) {
        throw new Error(`Invalid JWT_REFRESH_EXPIRATION value: ${jwtExpiration}`);
      }

      const payload = { sub: user.id, username: user.username };
      this.logger.error('expiration:', this.configService.get<string>('JWT_EXPIRATION'))
      const authToken = this.jwtService.sign(payload, {
        secret: this.configService.get<string>('JWT_SECRET'), 
        expiresIn: jwtExpiration,
      });

      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: refreshExpiration
      });
      
      return { authToken, refreshToken };  
  }

  async validateToken(token: string) {
    return this.jwtService.verify(token, { secret : this.configService.get<string>('JWT_SECRET')  });
  }

  async login(dto: LoginRequestDto): Promise<SingleResponseDto<LoginResponseDto>> {
    try {
      const user= await this.validateUser(dto);
      if(!user) {
        return {
          success:false,
          message: 'Login Fail. Invalid Username/email or Password'
        };
      }
      const { authToken, refreshToken } = await this.generateTokens(user);
      // await this.userService.updateDbRefreshToken(user.id, refreshToken);
      return {
        success:true,
        message: 'Login Success',
        data: {
          result: {
            id: user.id,
            email: user.email,
            username: user.username,
            profileName: user.profileName,
            roleNames: user.roleNames,
            authToken: authToken,
            refreshToken: refreshToken
          }
        }
      };
    } catch (error) {
      return {
        success:false,
        message: `Login Failed. ${error}`,
      };
    }
    
  }

  async validateUser(dto: LoginRequestDto): Promise<Tbluserinformation|null> {
    const user = await this.userService.validateUser(dto);
    if (user) {
      return user;
    }
    return null;
  }
 

}