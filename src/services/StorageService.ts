import * as vscode from 'vscode';

/**
 * Storage scope for data persistence
 */
export type StorageScope = 'workspace' | 'global';

/**
 * Interface for the Storage Service
 * Provides type-safe access to VS Code's storage APIs
 */
export interface IStorageService {
  /**
   * Retrieve a value from storage
   * @param key Storage key
   * @param scope Storage scope (workspace or global)
   * @returns The stored value or undefined if not found
   */
  get<T>(key: string, scope: StorageScope): Promise<T | undefined>;

  /**
   * Store a value in storage
   * @param key Storage key
   * @param value Value to store
   * @param scope Storage scope (workspace or global)
   */
  set<T>(key: string, value: T, scope: StorageScope): Promise<void>;

  /**
   * Delete a value from storage
   * @param key Storage key
   * @param scope Storage scope (workspace or global)
   */
  delete(key: string, scope: StorageScope): Promise<void>;

  /**
   * Get all keys from storage
   * @param scope Storage scope (workspace or global)
   * @returns Array of storage keys
   */
  keys(scope: StorageScope): Promise<readonly string[]>;
}

/**
 * Implementation of the Storage Service
 * Wraps VS Code's workspace and global state APIs with type-safe methods
 */
export class StorageService implements IStorageService {
  constructor(
    private readonly context: vscode.ExtensionContext
  ) {}

  /**
   * Get the appropriate storage based on scope
   */
  private getStorage(scope: StorageScope): vscode.Memento {
    return scope === 'workspace' 
      ? this.context.workspaceState 
      : this.context.globalState;
  }

  async get<T>(key: string, scope: StorageScope): Promise<T | undefined> {
    const storage = this.getStorage(scope);
    return storage.get<T>(key);
  }

  async set<T>(key: string, value: T, scope: StorageScope): Promise<void> {
    const storage = this.getStorage(scope);
    await storage.update(key, value);
  }

  async delete(key: string, scope: StorageScope): Promise<void> {
    const storage = this.getStorage(scope);
    await storage.update(key, undefined);
  }

  async keys(scope: StorageScope): Promise<readonly string[]> {
    const storage = this.getStorage(scope);
    return storage.keys();
  }
}
