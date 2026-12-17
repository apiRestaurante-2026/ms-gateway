import { Controller, Get, Param } from '@nestjs/common';
import { SpanKind, SpanStatusCode, trace } from '@opentelemetry/api';

@Controller('empleados')
export class MsEmpleadosController {
  private readonly tracer = trace.getTracer('ms-gateway');
  private readonly baseUrl =
    process.env.EMPLEADOS_SERVICE_URL || 'http://ms-empleados:3001/empleados';

  private toError(err: unknown): Error {
    return err instanceof Error ? err : new Error(String(err));
  }

  @Get()
  async findAll() {
    return this.tracer.startActiveSpan(
      'HTTP GET empleados',
      {
        kind: SpanKind.CLIENT,
        attributes: {
          'rpc.system': 'http',
          'peer.service': 'ms-empleados',
          'http.method': 'GET',
          'http.url': this.baseUrl,
        },
      },
      async (span) => {
        try {
          const res = await fetch(this.baseUrl);
          span.setAttribute('http.status_code', res.status);

          if (!res.ok) {
            const err = new Error(`ms-empleados respondio HTTP ${res.status}`);
            span.setStatus({
              code: SpanStatusCode.ERROR,
              message: err.message,
            });
            span.recordException(err);
            throw err;
          }

          const data = await res.json();
          if (Array.isArray(data)) {
            span.setAttribute('empleados.count', data.length);
          }
          span.setStatus({ code: SpanStatusCode.OK });
          return data;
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
  async findEmpleado(@Param('nif') nif: string) {
    const url = `${this.baseUrl}/${encodeURIComponent(nif)}`;
    return this.tracer.startActiveSpan(
      'HTTP GET empleado',
      {
        kind: SpanKind.CLIENT,
        attributes: {
          'rpc.system': 'http',
          'peer.service': 'ms-empleados',
          'http.method': 'GET',
          'http.url': url,
          'empleado.nif': nif,
        },
      },
      async (span) => {
        try {
          const res = await fetch(url);
          span.setAttribute('http.status_code', res.status);

          if (!res.ok) {
            const err = new Error(`ms-empleados respondio HTTP ${res.status}`);
            span.setStatus({
              code: SpanStatusCode.ERROR,
              message: err.message,
            });
            span.recordException(err);
            throw err;
          }

          const data = await res.json();
          span.setAttribute('empleado.found', Boolean(data));
          span.setStatus({ code: SpanStatusCode.OK });
          return data;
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