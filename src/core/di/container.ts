import type { HttpClient } from '@/core/contracts/http-client.contract';
import type { StoragePort } from '@/core/contracts/storage.contract';
import type { ContextCompressorRepository } from '@/domain/repositories/context-compressor.repository';
import type { MochilaRepository } from '@/domain/repositories/mochila.repository';
import { FetchHttpClient } from '@/infrastructure/http/fetch-http-client';
import { HttpContextCompressorRepository } from '@/infrastructure/repositories/http-context-compressor.repository';
import { HttpMochilaRepository } from '@/infrastructure/repositories/http-mochila.repository';
import { WebStorageAdapter } from '@/infrastructure/storage/web-storage.adapter';

export const DEFAULT_API_BASE_URL = 'https://mochila.onrender.com';

export interface AppContainer {
  readonly apiBaseUrl: string;
  readonly httpClient: HttpClient;
  readonly storage: StoragePort;
  readonly mochilaRepository: MochilaRepository;
  readonly contextCompressorRepository: ContextCompressorRepository;
}

export function createContainer(overrides: Partial<AppContainer> = {}): AppContainer {
  const configuredUrl = import.meta.env.PUBLIC_API_URL?.trim();
  const apiBaseUrl = overrides.apiBaseUrl ?? (configuredUrl || DEFAULT_API_BASE_URL);
  const httpClient = overrides.httpClient ?? new FetchHttpClient({ baseUrl: apiBaseUrl });

  return {
    apiBaseUrl,
    httpClient,
    storage: overrides.storage ?? new WebStorageAdapter(),
    mochilaRepository: overrides.mochilaRepository ?? new HttpMochilaRepository(httpClient),
    contextCompressorRepository:
      overrides.contextCompressorRepository ?? new HttpContextCompressorRepository(httpClient),
  };
}

export const container: AppContainer = createContainer();
