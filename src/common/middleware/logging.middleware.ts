import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl } = req;
    const timestamp = new Date().toISOString();
    const userAgent = req.get('user-agent') || '';

    res.on('finish', () => {
      const { statusCode } = res;
      const contentLength = res.get('content-length');
      this.logger.log(
        `[${timestamp}] ${method} ${originalUrl} ${statusCode} ${contentLength ?? 0}b - ${userAgent}`,
      );
    });

    this.logger.log(`[${timestamp}] --> ${method} ${originalUrl}`);
    next();
  }
}
