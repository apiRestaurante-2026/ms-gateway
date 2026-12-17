import { MS_CLIENTES } from '@apirestaurante/contracts';
import { Controller, Get, Inject, Param } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  context,
  propagation,
  SpanKind,
  SpanStatusCode,
  trace,
} from '@opentelemetry/api';
import { firstValueFrom } from 'rxjs';

@Controller('clientes')
export class MsClientesController {
  private readonly tracer = trace.getTracer('ms-gateway');

  constructor(
    @Inject(MS_CLIENTES.NAME)
    private readonly clientesClient: ClientProxy,
  ) {}

  private toError(err: unknown): Error {
    return err instanceof Error ? err : new Error(String(err));
  }

  private injectTraceContext(): Record<string, string> {
    const carrier: Record<string, string> = {};
    propagation.inject(context.active(), carrier);
    return carrier;
  }

  @Get()
  findAll() {
    const cmd = MS_CLIENTES.PATTERNS.Cliente.LISTAR.cmd;
    return this.tracer.startActiveSpan(
      `TCP ${cmd}`,
      {
        kind: SpanKind.CLIENT,
        attributes: {
          'rpc.system': 'nestjs-tcp',
          'peer.service': 'ms-clientes',
          'messaging.destination.name': cmd,
        },
      },
      async (span) => {
        try {
          const payload = { __traceContext: this.injectTraceContext() };
          const res = await firstValueFrom(this.clientesClient.send(cmd, payload));
          if (Array.isArray(res)) {
            span.setAttribute('clientes.count', res.length);
          }
          span.setStatus({ code: SpanStatusCode.OK });
          return res;
        } catch (err) {
          const errorObj = this.toError(err);
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: errorObj.message,
          });
          span.recordException(errorObj);
          throw errorObj;
        } finally {
          span.end();
        }
      },
    );
  }

  @Get(':nif')
  findUser(@Param('nif') nif: string) {
    const cmd = MS_CLIENTES.PATTERNS.Cliente.OBTENER.cmd;
    return this.tracer.startActiveSpan(
      `TCP ${cmd}`,
      {
        kind: SpanKind.CLIENT,
        attributes: {
          'rpc.system': 'nestjs-tcp',
          'peer.service': 'ms-clientes',
          'messaging.destination.name': cmd,
          'cliente.nif': nif,
        },
      },
      async (span) => {
        try {
          const payload = {
            nif,
            __traceContext: this.injectTraceContext(),
          };
          const res = await firstValueFrom(this.clientesClient.send(cmd, payload));
          span.setAttribute('cliente.found', Boolean(res));
          span.setStatus({ code: SpanStatusCode.OK });
          return res;
        } catch (err) {
          const errorObj = this.toError(err);
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: errorObj.message,
          });
          span.recordException(errorObj);
          throw errorObj;
        } finally {
          span.end();
        }
      },
    );
  }
}