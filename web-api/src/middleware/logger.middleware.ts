import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import onFinished from 'on-finished';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();

    onFinished(res, () => {
      const responseTime = Date.now() - start;
      console.log(
        `[${req.method}] ${req.originalUrl} - Status: ${res.statusCode} - Time: ${responseTime}ms`,
      );
    });

    next();
  }
}
