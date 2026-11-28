import type { HttpClient, HttpRequestOptions } from '@/core/contracts/http-client.contract';
import { AppError, HttpError } from '@/core/errors/app-error';

export interface FetchHttpClientConfig {
  baseUrl?: string;
  defaultHeaders?: Record<string, string>;
}

function extractBackendErrorMessage(raw: string, status: number, statusText: string): string {
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { error?: unknown; message?: unknown };
      if (typeof parsed.error === 'string' && parsed.error.trim()) {
        return parsed.error.trim();
      }
      if (typeof parsed.message === 'string' && parsed.message.trim()) {
        return parsed.message.trim();
      }
    } catch {
      // No es JSON: caemos al mensaje por estado HTTP.
    }
  }

  if (status === 413) return 'El mensaje o texto supera el tamaño máximo permitido por el servidor.';
  if (status === 502) return 'El servidor no pudo obtener respuesta de Gemini. Intenta de nuevo en unos segundos.';
  return `Error del servidor (${status}${statusText ? ` ${statusText}` : ''}).`;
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
    let response: Response;
    try {
      const headers: Record<string, string> = {
        ...options?.headers,
      };
      if (body !== undefined) {
        headers['Content-Type'] = headers['Content-Type'] ?? this.defaultHeaders['Content-Type'];
      }

      response = await fetch(this.buildUrl(url, options?.params), {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: options?.signal,
      });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') {
        throw new AppError('La petición fue cancelada o tardó demasiado.', 'REQUEST_ABORTED', undefined, cause);
      }
      throw new AppError(
        'No pudimos conectar con el backend de MOCHILA. Si el servidor en Render estaba dormido, vuelve a intentar en unos segundos.',
        'NETWORK_ERROR',
        undefined,
        cause,
      );
    }

    if (!response.ok) {
      const rawPayload = await response.text().catch(() => '');
      const message = extractBackendErrorMessage(rawPayload, response.status, response.statusText);
      throw new HttpError(message, response.status, rawPayload);
    }

    if (response.status === 204) {
      return undefined as TResponse;
    }

    return (await response.json()) as TResponse;
  }
}
