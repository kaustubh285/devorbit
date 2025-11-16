import * as vscode from 'vscode';
import { IStorageService } from '../services/StorageService';

/**
 * Simple tree provider for Notes panel
 * Shows a single item that opens the notes document when clicked
 */
export class NotesTreeProvider implements vscode.TreeDataProvider<NotesTreeItem> {
  private static readonly STORAGE_KEY = 'devorbit.notes.content';
  private onDidChangeTreeDataEmitter = new vscode.EventEmitter<NotesTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this.onDidChangeTreeDataEmitter.event;

  constructor(
    private context: vscode.ExtensionContext,
    private storageService: IStorageService
  ) {
    // Register the open notes command
    context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.openNotesEditor', async () => {
        await this.openNotesDocument();
      })
    );
  }

  getTreeItem(element: NotesTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: NotesTreeItem): Thenable<NotesTreeItem[]> {
    if (element) {
      return Promise.resolve([]);
    }

    // Return a single item that opens the notes
    const item = new NotesTreeItem(
      'Click to open notes',
      vscode.TreeItemCollapsibleState.None
    );
    item.command = {
      command: 'devProductivityHub.openNotesEditor',
      title: 'Open Notes',
    };
    item.iconPath = new vscode.ThemeIcon('note');
    item.tooltip = 'Click to open your quick notes in the editor';

    return Promise.resolve([item]);
  }

  refresh(): void {
    this.onDidChangeTreeDataEmitter.fire();
  }

  private async openNotesDocument(): Promise<void> {
    // Get or create the notes document
    const content = await this.storageService.get<string>(NotesTreeProvider.STORAGE_KEY, 'workspace') || '';
    
    // Create a new untitled document with the content
    const doc = await vscode.workspace.openTextDocument({
      content,
      language: 'markdown',
    });

    // Show the document
    const editor = await vscode.window.showTextDocument(doc, {
      preview: false,
      viewColumn: vscode.ViewColumn.One,
    });

    // Save content when document changes
    const disposable = vscode.workspace.onDidChangeTextDocument(async (e) => {
      if (e.document === doc) {
        await this.storageService.set(NotesTreeProvider.STORAGE_KEY, e.document.getText(), 'workspace');
      }
    });

    // Clean up when document is closed
    vscode.workspace.onDidCloseTextDocument((closedDoc) => {
      if (closedDoc === doc) {
        disposable.dispose();
      }
    });
  }
}

class NotesTreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(label, collapsibleState);
  }
}
