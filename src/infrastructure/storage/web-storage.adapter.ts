import type { StoragePort } from '@/core/contracts/storage.contract';

export class WebStorageAdapter implements StoragePort {
  constructor(private readonly storage: Storage | null = typeof window !== 'undefined' ? window.localStorage : null) {}

  getItem<T>(key: string): T | null {
    if (!this.storage) {
      return null;
    }

    const raw = this.storage.getItem(key);
    if (raw === null) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  setItem<T>(key: string, value: T): void {
    if (!this.storage) {
      return;
    }

    this.storage.setItem(key, JSON.stringify(value));
  }

  removeItem(key: string): void {
    this.storage?.removeItem(key);
  }

  clear(): void {
    this.storage?.clear();
  }
}
