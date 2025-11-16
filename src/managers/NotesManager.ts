import * as vscode from 'vscode';
import { IStorageService } from '../services/StorageService';
import { NotesContent } from '../types/notes.types';

/**
 * Manages the notes scratchpad content and persistence
 */
export class NotesManager {
  private static readonly STORAGE_KEY = 'devorbit.notes.content';
  private content: NotesContent;
  private autoSaveTimeout: NodeJS.Timeout | undefined;
  private initialized: boolean = false;

  constructor(private storageService: IStorageService) {
    this.content = {
      text: '',
      lastModified: Date.now(),
      characterCount: 0,
      lineCount: 0,
    };
    this.initialize();
  }

  /**
   * Initialize by loading content from storage
   */
  private async initialize(): Promise<void> {
    this.content = await this.loadContent();
    this.initialized = true;
  }

  /**
   * Get the current notes content
   */
  public getContent(): NotesContent {
    return { ...this.content };
  }

  /**
   * Update the notes content
   */
  public async updateContent(text: string): Promise<void> {
    this.content = {
      text,
      lastModified: Date.now(),
      characterCount: text.length,
      lineCount: text.split('\n').length,
    };

    // Debounced save
    if (this.autoSaveTimeout) {
      clearTimeout(this.autoSaveTimeout);
    }

    this.autoSaveTimeout = setTimeout(async () => {
      await this.saveContent();
    }, 500);
  }

  /**
   * Clear all notes content
   */
  public async clearContent(): Promise<void> {
    this.content = {
      text: '',
      lastModified: Date.now(),
      characterCount: 0,
      lineCount: 0,
    };

    await this.saveContent();
  }

  /**
   * Save content to storage
   */
  private async saveContent(): Promise<void> {
    await this.storageService.set(NotesManager.STORAGE_KEY, this.content, 'workspace');
  }

  /**
   * Load content from storage
   */
  private async loadContent(): Promise<NotesContent> {
    const stored = await this.storageService.get<NotesContent>(NotesManager.STORAGE_KEY, 'workspace');

    if (stored) {
      return stored;
    }

    // Default empty content
    return {
      text: '',
      lastModified: Date.now(),
      characterCount: 0,
      lineCount: 0,
    };
  }

  /**
   * Cleanup resources
   */
  public dispose(): void {
    if (this.autoSaveTimeout) {
      clearTimeout(this.autoSaveTimeout);
    }
  }
}
