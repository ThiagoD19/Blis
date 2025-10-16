import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

const DEFAULT_PORT = 3000;
const SWAGGER_PATH = 'api/docs';
const API_VERSION = '1.0';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  configureValidation(app);
  configureSwagger(app);

  const port = process.env.PORT || DEFAULT_PORT;
  await app.listen(port);

  logApplicationStartup(port);
}

function configureValidation(app: any): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}

function configureSwagger(app: any): void {
  const config = new DocumentBuilder()
    .setTitle('Blis API Gateway')
    .setDescription('MVP do Blis API Gateway - Normalização de Provedores de Voos')
    .setVersion(API_VERSION)
    .addBearerAuth()
    .addTag('Flights', 'Endpoints para busca, tarifação e reserva de voos')
    .addTag('Authentication', 'Endpoints para autenticação (desenvolvimento)')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(SWAGGER_PATH, app, document);
}

function logApplicationStartup(port: number | string): void {
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger documentation: http://localhost:${port}/${SWAGGER_PATH}`);
  console.log(`To get a JWT token for testing, POST to http://localhost:${port}/auth/token\n`);
}

bootstrap();

