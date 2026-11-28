export interface HttpRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
}

export interface HttpReader {
  get<TResponse>(url: string, options?: HttpRequestOptions): Promise<TResponse>;
}

export interface HttpWriter {
  post<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  put<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  patch<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  delete<TResponse>(url: string, options?: HttpRequestOptions): Promise<TResponse>;
}

export interface HttpClient extends HttpReader, HttpWriter {}
