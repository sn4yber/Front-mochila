import type { HttpClient } from '@/core/contracts/http-client.contract';
import type { StoragePort } from '@/core/contracts/storage.contract';
import { FetchHttpClient } from '@/infrastructure/http/fetch-http-client';
import { WebStorageAdapter } from '@/infrastructure/storage/web-storage.adapter';

export interface AppContainer {
  readonly httpClient: HttpClient;
  readonly storage: StoragePort;
}

export function createContainer(overrides: Partial<AppContainer> = {}): AppContainer {
  const apiBaseUrl = import.meta.env.PUBLIC_API_URL ?? '';

  return {
    httpClient: overrides.httpClient ?? new FetchHttpClient({ baseUrl: apiBaseUrl }),
    storage: overrides.storage ?? new WebStorageAdapter(),
  };
}

export const container: AppContainer = createContainer();
