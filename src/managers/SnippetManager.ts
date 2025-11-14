import * as vscode from 'vscode';
import { ISnippetManager, Snippet, Shortcut } from '../types/snippet.types';
import { IStorageService } from '../services/StorageService';
import { randomUUID } from 'crypto';
import { sanitizeInput } from '../utils/security';

/**
 * Storage key for snippets in global state
 */
const SNIPPET_STORAGE_KEY = 'devhub.snippets';

/**
 * Storage data structure for snippets and shortcuts
 */
interface SnippetStorageData {
  snippets: Snippet[];
  shortcuts: Shortcut[];
}

/**
 * Snippet Manager implementation
 * Handles CRUD operations, persistence, and execution for snippets and shortcuts
 */
export class SnippetManager implements ISnippetManager {
  constructor(private readonly storageService: IStorageService) {}

  async getSnippets(): Promise<Snippet[]> {
    const data = await this.getStorageData();
    return data.snippets;
  }

  async addSnippet(snippet: Snippet): Promise<void> {
    const data = await this.getStorageData();
    
    // Ensure snippet has an ID
    if (!snippet.id) {
      snippet.id = randomUUID();
    }
    
    // Sanitize user inputs
    const sanitizedSnippet: Snippet = {
      ...snippet,
      label: sanitizeInput(snippet.label),
      content: sanitizeInput(snippet.content),
      language: snippet.language ? sanitizeInput(snippet.language) : undefined,
      icon: snippet.icon ? sanitizeInput(snippet.icon) : undefined,
      shortcut: snippet.shortcut ? sanitizeInput(snippet.shortcut) : undefined
    };
    
    if (!sanitizedSnippet.label || sanitizedSnippet.label.length === 0) {
      throw new Error('Snippet label cannot be empty');
    }
    
    data.snippets.push(sanitizedSnippet);
    await this.saveStorageData(data);
  }

  async updateSnippet(id: string, updates: Partial<Snippet>): Promise<void> {
    const data = await this.getStorageData();
    const index = data.snippets.findIndex(s => s.id === id);
    
    if (index === -1) {
      throw new Error(`Snippet with id ${id} not found`);
    }
    
    // Sanitize text inputs if they're being updated
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.label !== undefined) {
      sanitizedUpdates.label = sanitizeInput(sanitizedUpdates.label);
      if (!sanitizedUpdates.label || sanitizedUpdates.label.length === 0) {
        throw new Error('Snippet label cannot be empty');
      }
    }
    if (sanitizedUpdates.content !== undefined) {
      sanitizedUpdates.content = sanitizeInput(sanitizedUpdates.content);
    }
    if (sanitizedUpdates.language !== undefined) {
      sanitizedUpdates.language = sanitizeInput(sanitizedUpdates.language);
    }
    if (sanitizedUpdates.icon !== undefined) {
      sanitizedUpdates.icon = sanitizeInput(sanitizedUpdates.icon);
    }
    if (sanitizedUpdates.shortcut !== undefined) {
      sanitizedUpdates.shortcut = sanitizeInput(sanitizedUpdates.shortcut);
    }
    
    // Merge updates, ensuring id cannot be changed
    data.snippets[index] = {
      ...data.snippets[index],
      ...sanitizedUpdates,
      id: data.snippets[index].id
    };
    
    await this.saveStorageData(data);
  }

  async deleteSnippet(id: string): Promise<void> {
    const data = await this.getStorageData();
    const filteredSnippets = data.snippets.filter(s => s.id !== id);
    
    if (filteredSnippets.length === data.snippets.length) {
      throw new Error(`Snippet with id ${id} not found`);
    }
    
    data.snippets = filteredSnippets;
    await this.saveStorageData(data);
  }

  async insertSnippet(id: string): Promise<void> {
    const snippets = await this.getSnippets();
    const snippet = snippets.find(s => s.id === id);
    
    if (!snippet) {
      throw new Error(`Snippet with id ${id} not found`);
    }
    
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      throw new Error('No active text editor');
    }
    
    // Check if snippet is language-specific
    if (snippet.language && editor.document.languageId !== snippet.language) {
      const proceed = await vscode.window.showWarningMessage(
        `This snippet is for ${snippet.language} but the current file is ${editor.document.languageId}. Insert anyway?`,
        'Yes',
        'No'
      );
      
      if (proceed !== 'Yes') {
        return;
      }
    }
    
    // Insert snippet using VS Code's snippet API
    const snippetString = new vscode.SnippetString(snippet.content);
    await editor.insertSnippet(snippetString);
  }

  async getShortcuts(): Promise<Shortcut[]> {
    const data = await this.getStorageData();
    return data.shortcuts;
  }

  async addShortcut(shortcut: Shortcut): Promise<void> {
    const data = await this.getStorageData();
    
    // Ensure shortcut has an ID
    if (!shortcut.id) {
      shortcut.id = randomUUID();
    }
    
    // Sanitize user inputs
    const sanitizedShortcut: Shortcut = {
      ...shortcut,
      label: sanitizeInput(shortcut.label),
      command: sanitizeInput(shortcut.command),
      icon: shortcut.icon ? sanitizeInput(shortcut.icon) : undefined
    };
    
    if (!sanitizedShortcut.label || sanitizedShortcut.label.length === 0) {
      throw new Error('Shortcut label cannot be empty');
    }
    if (!sanitizedShortcut.command || sanitizedShortcut.command.length === 0) {
      throw new Error('Shortcut command cannot be empty');
    }
    
    data.shortcuts.push(sanitizedShortcut);
    await this.saveStorageData(data);
  }

  async updateShortcut(id: string, updates: Partial<Shortcut>): Promise<void> {
    const data = await this.getStorageData();
    const index = data.shortcuts.findIndex(s => s.id === id);
    
    if (index === -1) {
      throw new Error(`Shortcut with id ${id} not found`);
    }
    
    // Sanitize text inputs if they're being updated
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.label !== undefined) {
      sanitizedUpdates.label = sanitizeInput(sanitizedUpdates.label);
      if (!sanitizedUpdates.label || sanitizedUpdates.label.length === 0) {
        throw new Error('Shortcut label cannot be empty');
      }
    }
    if (sanitizedUpdates.command !== undefined) {
      sanitizedUpdates.command = sanitizeInput(sanitizedUpdates.command);
      if (!sanitizedUpdates.command || sanitizedUpdates.command.length === 0) {
        throw new Error('Shortcut command cannot be empty');
      }
    }
    if (sanitizedUpdates.icon !== undefined) {
      sanitizedUpdates.icon = sanitizeInput(sanitizedUpdates.icon);
    }
    
    // Merge updates, ensuring id cannot be changed
    data.shortcuts[index] = {
      ...data.shortcuts[index],
      ...sanitizedUpdates,
      id: data.shortcuts[index].id
    };
    
    await this.saveStorageData(data);
  }

  async deleteShortcut(id: string): Promise<void> {
    const data = await this.getStorageData();
    const filteredShortcuts = data.shortcuts.filter(s => s.id !== id);
    
    if (filteredShortcuts.length === data.shortcuts.length) {
      throw new Error(`Shortcut with id ${id} not found`);
    }
    
    data.shortcuts = filteredShortcuts;
    await this.saveStorageData(data);
  }

  async executeShortcut(id: string): Promise<void> {
    const shortcuts = await this.getShortcuts();
    const shortcut = shortcuts.find(s => s.id === id);
    
    if (!shortcut) {
      throw new Error(`Shortcut with id ${id} not found`);
    }
    
    try {
      await vscode.commands.executeCommand(shortcut.command, ...(shortcut.args || []));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      vscode.window.showErrorMessage(
        `Failed to execute command "${shortcut.command}": ${errorMessage}`
      );
      throw error;
    }
  }

  /**
   * Get storage data with default structure
   */
  private async getStorageData(): Promise<SnippetStorageData> {
    const data = await this.storageService.get<SnippetStorageData>(
      SNIPPET_STORAGE_KEY,
      'global'
    );
    
    return data || { snippets: [], shortcuts: [] };
  }

  /**
   * Save storage data
   */
  private async saveStorageData(data: SnippetStorageData): Promise<void> {
    await this.storageService.set(SNIPPET_STORAGE_KEY, data, 'global');
  }
}
