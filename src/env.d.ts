/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** URL base del backend de Memo. */
  readonly PUBLIC_API_URL?: string;
  /** Origen de datos: 'mock' (por defecto) o 'api' cuando el backend confirme el formato. */
  readonly PUBLIC_DATA_SOURCE?: 'mock' | 'api';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
