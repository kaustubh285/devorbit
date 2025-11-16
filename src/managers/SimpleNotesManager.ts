import * as vscode from 'vscode';
import { IStorageService } from '../services/StorageService';

/**
 * Simple Notes Manager using a virtual document
 */
export class SimpleNotesManager {
  private static readonly STORAGE_KEY = 'devorbit.notes.content';
  private static readonly SCHEME = 'devorbit-notes';
  private static readonly URI = vscode.Uri.parse(`${SimpleNotesManager.SCHEME}:Quick Notes.md`);
  
  private content: string = '';
  private document: vscode.TextDocument | undefined;
  private contentProvider: NotesContentProvider;

  constructor(
    private context: vscode.ExtensionContext,
    private storageService: IStorageService
  ) {
    this.contentProvider = new NotesContentProvider(this);
    
    // Register content provider
    context.subscriptions.push(
      vscode.workspace.registerTextDocumentContentProvider(
        SimpleNotesManager.SCHEME,
        this.contentProvider
      )
    );

    // Register commands
    this.registerCommands();
    
    // Load content
    this.loadContent();
    
    // Save on document changes
    vscode.workspace.onDidChangeTextDocument(e => {
      if (e.document.uri.toString() === SimpleNotesManager.URI.toString()) {
        this.content = e.document.getText();
        this.saveContent();
      }
    });
  }

  private registerCommands(): void {
    // Open notes command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.openNotes', async () => {
        const doc = await vscode.workspace.openTextDocument(SimpleNotesManager.URI);
        await vscode.window.showTextDocument(doc, { preview: false });
      })
    );

    // Clear notes command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.clearNotes', async () => {
        const confirmed = await vscode.window.showWarningMessage(
          'Clear all notes?',
          { modal: true },
          'Clear'
        );
        if (confirmed === 'Clear') {
          this.content = '';
          await this.saveContent();
          this.contentProvider.update();
          vscode.window.showInformationMessage('Notes cleared');
        }
      })
    );
  }

  public getContent(): string {
    return this.content;
  }

  private async loadContent(): Promise<void> {
    const stored = await this.storageService.get<string>(SimpleNotesManager.STORAGE_KEY, 'workspace');
    if (stored) {
      this.content = stored;
    }
  }

  private async saveContent(): Promise<void> {
    await this.storageService.set(SimpleNotesManager.STORAGE_KEY, this.content, 'workspace');
  }
}

/**
 * Content provider for the notes document
 */
class NotesContentProvider implements vscode.TextDocumentContentProvider {
  private onDidChangeEmitter = new vscode.EventEmitter<vscode.Uri>();
  public onDidChange = this.onDidChangeEmitter.event;

  constructor(private notesManager: SimpleNotesManager) {}

  provideTextDocumentContent(uri: vscode.Uri): string {
    return this.notesManager.getContent();
  }

  public update(): void {
    this.onDidChangeEmitter.fire(vscode.Uri.parse('devorbit-notes:Quick Notes.md'));
  }
}
