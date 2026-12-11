import './tracing';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  const port = Number(process.env.PORT || process.env.PORT_GATEWAY || 3010);
  await app.listen(port);
  console.log(`ms-gateway escuchando en el puerto ${port}`);
}
bootstrap();