import { ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {

    private readonly logger = new Logger(JwtAuthGuard.name);
    constructor(
      private jwtService: JwtService,
      private configService: ConfigService) {
      super();
    }
    
    canActivate(context: ExecutionContext) {
      const req: Request = context.switchToHttp().getRequest();
      const jwtToken = this.extractJwtFromAuthHeader(req.headers['authorization']);
      this.logger.log('token:', jwtToken);
      if (!jwtToken) {
          throw new Error('Authorization header not found');
        }
      return super.canActivate(context);
    }
  
    handleRequest(err, user, info) {
        if(err) this.logger.log('err:',err);
        if(user) this.logger.log('user:',user);
        if(info) this.logger.log('info:',info);
        if (err || !user) {
          throw err || new UnauthorizedException();
        }
        return user;
    }

    
    
    extractJwtFromAuthHeader(authorizationHeader?: string): string | null {
        if (!authorizationHeader) {
          return null;
        }
        const [type, token] = authorizationHeader.split(' ');
        if (type !== 'Bearer') {
          return null;
        }
        if (!token) {
          return null;
        }
        return token;
    }
      

}