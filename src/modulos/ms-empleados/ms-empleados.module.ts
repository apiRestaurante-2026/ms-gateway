import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { MS_EMPLEADOS } from '@apirestaurante/contracts';
import { MsEmpleadosController } from './ms-empleados.controller';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: MS_EMPLEADOS.NAME,
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => {
          const envPort = configService.get<number | string>('MS_EMPLEADOS_PORT');
          const port =
            envPort !== undefined && envPort !== '' ? Number(envPort) : MS_EMPLEADOS.PORT;

          return {
            transport: Transport.TCP,
            options: {
              host: configService.get<string>('MS_EMPLEADOS_HOST') || MS_EMPLEADOS.HOST,
              port,
            },
          };
        },
      },
    ]),
  ],
  controllers: [MsEmpleadosController],
})
export class EmpleadosModule {}