import * as vscode from 'vscode';
import { ISnippetManager, Snippet } from '../types/snippet.types';
import { SnippetTreeProvider, SnippetTreeItem } from '../ui/SnippetTreeProvider';
import { IUIService } from '../services/UIService';
import { randomUUID } from 'crypto';

/**
 * Snippet UI Manager
 * Manages the UI interactions for snippets
 */
export class SnippetUIManager {
  private treeView: vscode.TreeView<SnippetTreeItem>;
  private treeProvider: SnippetTreeProvider;

  constructor(
    private readonly snippetManager: ISnippetManager,
    private readonly uiService: IUIService,
    private readonly context: vscode.ExtensionContext
  ) {
    this.treeProvider = new SnippetTreeProvider([]);
    this.treeView = vscode.window.createTreeView('devProductivityHub.snippetView', {
      treeDataProvider: this.treeProvider,
      showCollapseAll: false
    });

    this.context.subscriptions.push(this.treeView);
  }

  /**
   * Initialize the snippet tree view
   */
  public async initialize(): Promise<void> {
    await this.refresh();
  }

  /**
   * Refresh the snippet tree view
   */
  public async refresh(): Promise<void> {
    const snippets = await this.snippetManager.getSnippets();
    this.treeProvider.refresh(snippets);
  }

  /**
   * Insert a snippet by ID
   */
  public async insertSnippet(id: string): Promise<void> {
    try {
      await this.snippetManager.insertSnippet(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      vscode.window.showErrorMessage(`Failed to insert snippet: ${errorMessage}`);
    }
  }

  /**
   * Add a new snippet
   */
  public async addSnippet(): Promise<void> {
    await this.showAddSnippetDialog();
  }

  /**
   * Edit an existing snippet
   */
  public async editSnippet(id: string): Promise<void> {
    await this.showEditSnippetDialog(id);
  }

  /**
   * Delete a snippet
   */
  public async deleteSnippet(id: string): Promise<void> {
    const confirmation = await vscode.window.showWarningMessage(
      'Are you sure you want to delete this snippet?',
      'Yes',
      'No'
    );

    if (confirmation !== 'Yes') {
      return;
    }

    try {
      await this.snippetManager.deleteSnippet(id);
      await this.refresh();
      vscode.window.showInformationMessage('Snippet deleted successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      vscode.window.showErrorMessage(`Failed to delete snippet: ${errorMessage}`);
    }
  }

  /**
   * Show dialog to add a new snippet
   */
  private async showAddSnippetDialog(): Promise<void> {
    const label = await vscode.window.showInputBox({
      prompt: 'Enter snippet label',
      placeHolder: 'e.g., Console Log'
    });

    if (!label) {
      return;
    }

    const content = await vscode.window.showInputBox({
      prompt: 'Enter snippet content (use ${1:placeholder} for tab stops)',
      placeHolder: 'e.g., console.log(${1:message});',
      value: ''
    });

    if (content === undefined) {
      return;
    }

    const language = await vscode.window.showInputBox({
      prompt: 'Enter language ID (optional, leave empty for all languages)',
      placeHolder: 'e.g., javascript, typescript, python'
    });

    const icon = await vscode.window.showInputBox({
      prompt: 'Enter icon name (optional, VS Code codicon name)',
      placeHolder: 'e.g., code, symbol-method, file-code'
    });

    try {
      const snippet: Snippet = {
        id: randomUUID(),
        label,
        content,
        language: language || undefined,
        icon: icon || undefined
      };

      await this.snippetManager.addSnippet(snippet);
      await this.refresh();
      vscode.window.showInformationMessage('Snippet added successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      vscode.window.showErrorMessage(`Failed to add snippet: ${errorMessage}`);
    }
  }

  /**
   * Show dialog to edit an existing snippet
   */
  private async showEditSnippetDialog(id: string): Promise<void> {
    const snippets = await this.snippetManager.getSnippets();
    const snippet = snippets.find(s => s.id === id);

    if (!snippet) {
      vscode.window.showErrorMessage('Snippet not found');
      return;
    }

    const label = await vscode.window.showInputBox({
      prompt: 'Enter snippet label',
      value: snippet.label
    });

    if (!label) {
      return;
    }

    const content = await vscode.window.showInputBox({
      prompt: 'Enter snippet content',
      value: snippet.content
    });

    if (content === undefined) {
      return;
    }

    const language = await vscode.window.showInputBox({
      prompt: 'Enter language ID (optional)',
      value: snippet.language || ''
    });

    const icon = await vscode.window.showInputBox({
      prompt: 'Enter icon name (optional)',
      value: snippet.icon || ''
    });

    try {
      await this.snippetManager.updateSnippet(id, {
        label,
        content,
        language: language || undefined,
        icon: icon || undefined
      });

      await this.refresh();
      vscode.window.showInformationMessage('Snippet updated successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      vscode.window.showErrorMessage(`Failed to update snippet: ${errorMessage}`);
    }
  }

}
