import { MS_CLIENTES } from '@apirestaurante/contracts';
import { Controller, Get, Inject, Param } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('clientes')
export class MsClientesController {
  constructor(
    @Inject(MS_CLIENTES.NAME)
    private readonly clientesClient: ClientProxy,
  ) {}

  @Get()
  findAll() {
    console.log('ms-gateway: listado de clientes');
    const cmd = MS_CLIENTES.PATTERNS.Cliente.LISTAR.cmd;
    console.log(cmd);
    return firstValueFrom(this.clientesClient.send(cmd, {}));
  }

  @Get(':nif')
  findUser(@Param('nif') nif: string) {
    console.log('ms-gateway: get user detail for nif:', nif);
    const cmd = MS_CLIENTES.PATTERNS.Cliente.OBTENER.cmd;
    console.log(cmd);
    return firstValueFrom(this.clientesClient.send(cmd, { nif }));
  }
}