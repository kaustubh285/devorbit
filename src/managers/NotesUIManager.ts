import * as vscode from 'vscode';
import { NotesManager } from './NotesManager';
import { NotesWebviewProvider } from '../ui/NotesWebviewProvider';

/**
 * Manages the Notes UI components and commands
 */
export class NotesUIManager {
  private webviewProvider: NotesWebviewProvider;

  constructor(
    private context: vscode.ExtensionContext,
    private notesManager: NotesManager
  ) {
    console.log('[NotesUIManager] Constructor called');
    this.webviewProvider = new NotesWebviewProvider(context.extensionUri, notesManager);
    console.log('[NotesUIManager] WebviewProvider created');
    this.registerCommands();
    console.log('[NotesUIManager] Commands registered');
    this.registerWebviewProvider();
    console.log('[NotesUIManager] WebviewProvider registered with viewType:', NotesWebviewProvider.viewType);
  }

  /**
   * Register the webview provider
   */
  private registerWebviewProvider(): void {
    this.context.subscriptions.push(
      vscode.window.registerWebviewViewProvider(
        NotesWebviewProvider.viewType,
        this.webviewProvider
      )
    );
  }

  /**
   * Register commands
   */
  private registerCommands(): void {
    // Clear notes command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.clearNotes', async () => {
        const confirmed = await vscode.window.showWarningMessage(
          'Are you sure you want to clear all notes? This cannot be undone.',
          { modal: true },
          'Clear'
        );

        if (confirmed === 'Clear') {
          await this.notesManager.clearContent();
          this.webviewProvider.refresh();
          vscode.window.showInformationMessage('Notes cleared successfully');
        }
      })
    );

    // Refresh notes command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.refreshNotes', () => {
        this.webviewProvider.refresh();
      })
    );

    // Open notes settings command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.openNotesSettings', () => {
        vscode.commands.executeCommand(
          'workbench.action.openSettings',
          'devProductivityHub.notes'
        );
      })
    );
  }

  /**
   * Cleanup resources
   */
  public dispose(): void {
    // Cleanup is handled by context.subscriptions
  }
}
