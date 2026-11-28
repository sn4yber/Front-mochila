export interface StorageReader {
  getItem<T>(key: string): T | null;
}

export interface StorageWriter {
  setItem<T>(key: string, value: T): void;
  removeItem(key: string): void;
  clear(): void;
}

export interface StoragePort extends StorageReader, StorageWriter {}
