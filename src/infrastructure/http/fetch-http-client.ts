import type { HttpClient, HttpRequestOptions } from '@/core/contracts/http-client.contract';
import { HttpError } from '@/core/errors/app-error';

export interface FetchHttpClientConfig {
  baseUrl?: string;
  defaultHeaders?: Record<string, string>;
}

export class FetchHttpClient implements HttpClient {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Record<string, string>;

  constructor(config: FetchHttpClientConfig = {}) {
    this.baseUrl = config.baseUrl?.replace(/\/+$/, '') ?? '';
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...config.defaultHeaders,
    };
  }

  get<TResponse>(url: string, options?: HttpRequestOptions): Promise<TResponse> {
    return this.request<TResponse>('GET', url, undefined, options);
  }

  post<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('POST', url, body, options);
  }

  put<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('PUT', url, body, options);
  }

  patch<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('PATCH', url, body, options);
  }

  delete<TResponse>(url: string, options?: HttpRequestOptions): Promise<TResponse> {
    return this.request<TResponse>('DELETE', url, undefined, options);
  }

  private buildUrl(url: string, params?: HttpRequestOptions['params']): string {
    const target = /^https?:\/\//i.test(url)
      ? url
      : `${this.baseUrl}/${url.replace(/^\/+/, '')}`;

    if (!params) {
      return target;
    }

    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    }

    const query = searchParams.toString();
    return query ? `${target}?${query}` : target;
  }

  private async request<TResponse>(
    method: string,
    url: string,
    body?: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    const response = await fetch(this.buildUrl(url, options?.params), {
      method,
      headers: {
        ...this.defaultHeaders,
        ...options?.headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: options?.signal,
    });

    if (!response.ok) {
      const errorPayload = await response.text().catch(() => '');
      throw new HttpError(
        `Request failed with status ${response.status}: ${response.statusText}`,
        response.status,
        errorPayload,
      );
    }

    if (response.status === 204) {
      return undefined as TResponse;
    }

    return (await response.json()) as TResponse;
  }
}
