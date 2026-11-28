import type { HttpClient } from '@/core/contracts/http-client.contract';
import type {
  ContextCompressionRequest,
  ContextCompressionResult,
  ContextQuestionComparison,
  ContextQuestionRequest,
} from '@/domain/entities/context.entity';
import type { ContextCompressorRepository } from '@/domain/repositories/context-compressor.repository';

export class HttpContextCompressorRepository implements ContextCompressorRepository {
  constructor(private readonly httpClient: HttpClient) {}

  compress(request: ContextCompressionRequest): Promise<ContextCompressionResult> {
    return this.httpClient.post<ContextCompressionResult, ContextCompressionRequest>(
      '/api/comprimir',
      request,
    );
  }

  ask(request: ContextQuestionRequest): Promise<ContextQuestionComparison> {
    return this.httpClient.post<ContextQuestionComparison, ContextQuestionRequest>(
      '/api/preguntar',
      request,
    );
  }
}
