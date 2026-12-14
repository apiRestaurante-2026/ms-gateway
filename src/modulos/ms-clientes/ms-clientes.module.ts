import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { MS_CLIENTES } from '@apirestaurante/contracts';
import { MsClientesController } from './ms-clientes.controller';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: MS_CLIENTES.NAME,
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => {
          const envPort = configService.get<number | string>('MS_CLIENTES_PORT');
          const port =
            envPort !== undefined && envPort !== '' ? Number(envPort) : MS_CLIENTES.PORT;

          return {
            transport: Transport.TCP,
            options: {
              host: configService.get<string>('MS_CLIENTES_HOST') || MS_CLIENTES.HOST,
              port,
            },
          };
        },
      },
    ]),
  ],
  controllers: [MsClientesController],
})
export class ClientesModule {}