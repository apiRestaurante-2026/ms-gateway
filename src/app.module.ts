import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClientesModule } from './modulos/ms-clientes/ms-clientes.module';
import { EmpleadosModule } from './modulos/ms-empleados/ms-empleados.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ClientesModule,
    EmpleadosModule,
  ],
})
export class AppModule {}