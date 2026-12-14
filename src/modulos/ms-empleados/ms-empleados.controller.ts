import { MS_EMPLEADOS } from '@apirestaurante/contracts';
import { Controller, Get, Inject, Param } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('empleados')
export class MsEmpleadosController {
  constructor(
    @Inject(MS_EMPLEADOS.NAME)
    private readonly empleadosClient: ClientProxy,
  ) {}

  @Get()
  findAll() {
    const cmd = MS_EMPLEADOS.PATTERNS.Empleado.LISTAR.cmd;
    return firstValueFrom(this.empleadosClient.send(cmd, {}));
  }

  @Get(':nif')
  findEmpleado(@Param('nif') nif: string) {
    const cmd = MS_EMPLEADOS.PATTERNS.Empleado.OBTENER.cmd;
    return firstValueFrom(this.empleadosClient.send(cmd, { nif }));
  }
}