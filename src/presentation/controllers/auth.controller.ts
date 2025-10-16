import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { TokenGenerator } from '@shared/utils/token-generator.util';

const DEFAULT_USER_ID = 'test-user-123';
const DEFAULT_EMAIL = 'test@example.com';
const DEFAULT_ROLE = 'customer';
const TOKEN_TYPE = 'Bearer';

/**
 * Auth Controller
 * Controller auxiliar para gerar tokens JWT (apenas para desenvolvimento/testes)
 * Em produção, seria substituído por integração com sistema de autenticação real
 */
@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly configService: ConfigService) {}

  @Post('token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Gerar token JWT para testes',
    description: 'Endpoint auxiliar para gerar tokens de autenticação (apenas desenvolvimento)',
  })
  @ApiResponse({ status: 200, description: 'Token gerado com sucesso' })
  generateToken(@Body() body: { userId?: string; email?: string }) {
    const secret = this.configService.get<string>('JWT_SECRET');
    const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN');

    const payload = {
      userId: body.userId || DEFAULT_USER_ID,
      email: body.email || DEFAULT_EMAIL,
      role: DEFAULT_ROLE,
    };

    const token = TokenGenerator.generate(payload, secret, expiresIn);
    return {
      accessToken: token,
      tokenType: TOKEN_TYPE,
      expiresIn,
    };
  }
}

