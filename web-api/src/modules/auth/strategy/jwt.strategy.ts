import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
      console.log('JWT SECRET:',configService.get<string>('JWT_SECRET'));
      super({
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), 
        ignoreExpiration: false, 
        secretOrKey: configService.get<string>('JWT_SECRET'), 
      });
    }
  

  async validate(payload: any) {
    return { userId: payload.sub, username: payload.username };
  }
}