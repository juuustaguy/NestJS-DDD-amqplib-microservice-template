import { Injectable } from '@nestjs/common';

import { ContextTracing } from '@example/infrastructure/logger/context-tracing/context-tracing';

@Injectable()
export class ContextTracingService extends ContextTracing {
}
