import {
  LoginRequestDto,
  LoginResponseDto,
  SingleResponseDto,
} from '@bugz-mono/shared-dtos';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { Tbluserinformation } from '@bugz-mono/shared-database';
import { ConfigService } from '@nestjs/config';
import { provideExperimentalZonelessChangeDetection } from '@angular/core';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private configService: ConfigService,
    private jwtService: JwtService,
    private userService: UsersService
  ) {}

  async generateTokens(userId: number, userName: string) {
    const jwtExpiration = this.configService.get<string>(
      'JWT_EXPIRATION',
      '15m'
    );
    if (
      !jwtExpiration ||
      (!isNaN(Number(jwtExpiration)) && Number(jwtExpiration) <= 0)
    ) {
      throw new Error(`Invalid JWT_EXPIRATION value: ${jwtExpiration}`);
    }
    const refreshExpiration = this.configService.get<string>(
      'JWT_EXPIRATION',
      '7d'
    );
    if (
      !refreshExpiration ||
      (!isNaN(Number(refreshExpiration)) && Number(refreshExpiration) <= 0)
    ) {
      throw new Error(`Invalid JWT_REFRESH_EXPIRATION value: ${jwtExpiration}`);
    }

    const payload = { sub: userId, username: userName };
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: jwtExpiration,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: refreshExpiration,
    });

    return { accessToken, refreshToken };
  }

  async validateToken(token: string) {
    return this.jwtService.verify(token, {
      secret: this.configService.get<string>('JWT_SECRET'),
    });
  }

  async login(dto: LoginRequestDto): Promise<SingleResponseDto<any>> {
    try {
      this.logger.log('login DTO:');
      console.log(JSON.stringify(dto));
      const user = await this.validateUser(dto);
      if (!user) {
        return {
          success: false,
          message: 'Login Fail. Invalid Username/email or Password',
        };
      }

      if (dto.adminOnly == 1) {
        const hasSuperAdminRole =
          user.roleNames?.some((role) => role === 'Super Admin') ?? false;
        if (!hasSuperAdminRole) {
          if (user.idApp !== dto.appId) {
            return {
              success: false,
              message: 'Invalid source Url',
            };
          }
        }
        const hasAdminRole =
          user.roleNames?.some(
            (role) => role === 'Admin' || role === 'Super Admin'
          ) ?? false;

        if (!hasAdminRole) {
          return {
            success: false,
            message: 'Login restricted to Admins only.',
          };
        }
      }
      const { accessToken, refreshToken } = await this.generateTokens(
        user.id,
        user.username
      );
      await this.userService.updateRefreshToken(user.id, refreshToken);
      return {
        success: true,
        message: 'Login Success',
        data: {
          result: {
            id: user.id,
            email: user.email,
            idApp: user.idApp,
            appLogo: user.app?.imageLogo,
            appName: user.app?.appName,
            username: user.username,
            profileName: user.profileName,
            roleNames: user.roleNames,
            accessToken: accessToken,
            refreshToken: refreshToken,
            backColor: user.app?.backColor,
            foreColor: user.app?.foreColor,
          },
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `Login Failed. ${error}`,
      };
    }
  }
  async refreshToken(userId: number, refreshToken: string) {
    const found = await this.userService.getOne({ id: userId });
    if (found.success) {
      const isMatch = await this.userService.validateRefreshToken(
        userId,
        refreshToken
      );
      if (isMatch) {
        const tokens = await this.generateTokens(
          found.data?.result.id,
          found.data?.result.username
        );
        await this.userService.updateRefreshToken(userId, tokens.refreshToken);
        return tokens;
      }
    }
  }

  async validateUser(dto: LoginRequestDto): Promise<any> {
    const user = await this.userService.validateUser(dto);
    if (user) {
      return user;
    }
    return null;
  }
}
