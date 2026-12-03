import { All, Controller, Param, Req } from '@nestjs/common';
import { Request } from 'express';
import { GatewayService } from './gateway.service';

@Controller()
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}

  @All('clientes')
  proxyClientesRoot(@Req() req: Request) {
    return this.gatewayService.forward('clientes', '', req);
  }

  @All('clientes/*')
  proxyClientesSubPath(@Param('0') subPath: string, @Req() req: Request) {
    return this.gatewayService.forward('clientes', subPath, req);
  }

  @All('empleados')
  proxyEmpleadosRoot(@Req() req: Request) {
    return this.gatewayService.forward('empleados', '', req);
  }

  @All('empleados/*')
  proxyEmpleadosSubPath(@Param('0') subPath: string, @Req() req: Request) {
    return this.gatewayService.forward('empleados', subPath, req);
  }
}