import {CanActivate, ExecutionContext, Injectable, UnauthorizedException} from '@nestjs/common';
import {ConfigService} from '@nestjs/config';
import * as jwt from 'jsonwebtoken';

const BEARER_PREFIX = 'Bearer ';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Missing authorization header');
    }

    const token = this.extractToken(authHeader);
    request.user = this.verifyToken(token);
    return true;
  }

  private extractToken(authHeader: string): string {
    return authHeader.replace(BEARER_PREFIX, '');
  }

  private verifyToken(token: string): any {
    try {
      const secret = this.configService.get<string>('JWT_SECRET');
      return jwt.verify(token, secret);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}

