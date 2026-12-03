import { HttpException, Injectable } from '@nestjs/common';
import { Request } from 'express';

export type TargetService = 'clientes' | 'empleados';

@Injectable()
export class GatewayService {
  private readonly targets: Record<TargetService, string> = {
    clientes: process.env.CLIENTES_SERVICE_URL || 'http://ms-clientes:3002',
    empleados: process.env.EMPLEADOS_SERVICE_URL || 'http://ms-empleados:3001',
  };

  async forward(target: TargetService, subPath: string, req: Request): Promise<unknown> {
    const baseUrl = this.targets[target].replace(/\/+$/, '');
    const cleanSubPath = subPath ? `/${subPath.replace(/^\/+/, '')}` : '';
    const queryString = req.originalUrl.includes('?')
      ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
      : '';

    const url = `${baseUrl}/${target}${cleanSubPath}${queryString}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (req.headers.authorization) {
      headers['Authorization'] = String(req.headers.authorization);
    }

    const method = req.method.toUpperCase();
    const hasBody = !['GET', 'HEAD'].includes(method) && req.body !== undefined;

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: hasBody ? JSON.stringify(req.body) : undefined,
      });
    } catch (error) {
      throw new HttpException(
        {
          message: `No se pudo conectar con el servicio de ${target}`,
          targetUrl: url,
          detail: error instanceof Error ? error.message : 'Error de red',
        },
        502,
      );
    }

    const rawText = await response.text();
    let parsedBody: unknown = null;

    if (rawText) {
      try {
        parsedBody = JSON.parse(rawText);
      } catch {
        parsedBody = rawText;
      }
    }

    if (!response.ok) {
      throw new HttpException(
        parsedBody ?? { message: `Error en ${target}`, statusCode: response.status },
        response.status,
      );
    }

    return parsedBody;
  }
}