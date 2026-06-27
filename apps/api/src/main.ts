import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validate & strip incoming request bodies based on DTO classes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove properties not in the DTO
      forbidNonWhitelisted: true, // 400 if extra properties are sent
      transform: true, // auto-convert payloads to DTO instances
    }),
  );

  // Allow the Next.js frontend to call this API
  app.enableCors({
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  });

  app.setGlobalPrefix('api');

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`API running on http://localhost:${port}/api`);
}

bootstrap();
