import type { HttpClient } from '@/core/contracts/http-client.contract';
import type { StoragePort } from '@/core/contracts/storage.contract';
import type { MochilaRepository } from '@/domain/repositories/mochila.repository';
import { FetchHttpClient } from '@/infrastructure/http/fetch-http-client';
import { MockMochilaRepository } from '@/infrastructure/repositories/mock-mochila.repository';
import { WebStorageAdapter } from '@/infrastructure/storage/web-storage.adapter';

export interface AppContainer {
  readonly httpClient: HttpClient;
  readonly storage: StoragePort;
  readonly mochilaRepository: MochilaRepository;
}

/**
 * Elige el repositorio de la Mochila según PUBLIC_DATA_SOURCE.
 * 'api' queda reservado para HttpMochilaRepository (eventos SSE del backend). No se implementa
 * hasta que el backend confirme el formato; mientras tanto se usan los datos de ejemplo, que la
 * interfaz siempre marca como «Datos de ejemplo».
 */
function createMochilaRepository(_httpClient: HttpClient): MochilaRepository {
  const source = import.meta.env.PUBLIC_DATA_SOURCE ?? 'mock';
  if (source === 'api') {
    // TODO backend: return new HttpMochilaRepository(_httpClient);
    return new MockMochilaRepository();
  }
  return new MockMochilaRepository();
}

export function createContainer(overrides: Partial<AppContainer> = {}): AppContainer {
  const apiBaseUrl = import.meta.env.PUBLIC_API_URL ?? '';
  const httpClient = overrides.httpClient ?? new FetchHttpClient({ baseUrl: apiBaseUrl });

  return {
    httpClient,
    storage: overrides.storage ?? new WebStorageAdapter(),
    mochilaRepository: overrides.mochilaRepository ?? createMochilaRepository(httpClient),
  };
}

export const container: AppContainer = createContainer();
