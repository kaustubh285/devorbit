import * as vscode from 'vscode';
import { NotesManager } from '../managers/NotesManager';
import { NotesMessage, NotesMessageType } from '../types/notes.types';

/**
 * Provides the webview for the Notes panel
 */
export class NotesWebviewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'devProductivityHub.notesView';
  private view?: vscode.WebviewView;

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly notesManager: NotesManager
  ) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void | Thenable<void> {
    this.view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.extensionUri],
    };

    webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);

    // Handle messages from the webview
    webviewView.webview.onDidReceiveMessage(async (message: NotesMessage) => {
      switch (message.type) {
        case NotesMessageType.REQUEST_CONTENT:
          this.sendContent();
          break;
        case NotesMessageType.UPDATE_CONTENT:
          if (message.text !== undefined) {
            await this.notesManager.updateContent(message.text);
          }
          break;
        case NotesMessageType.CLEAR_CONTENT:
          await this.notesManager.clearContent();
          this.sendContent();
          break;
      }
    });

    // Send initial content
    this.sendContent();
  }

  /**
   * Send current content to the webview
   */
  private sendContent(): void {
    if (this.view) {
      const content = this.notesManager.getContent();
      this.view.webview.postMessage({
        type: NotesMessageType.CONTENT_UPDATED,
        content,
      } as NotesMessage);
    }
  }

  /**
   * Refresh the webview
   */
  public refresh(): void {
    this.sendContent();
  }

  /**
   * Generate HTML for the webview
   */
  private getHtmlForWebview(webview: vscode.Webview): string {
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'media', 'styles', 'notes.css')
    );

    const nonce = this.getNonce();

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
  <link href="${styleUri}" rel="stylesheet">
  <title>Notes</title>
</head>
<body>
  <div class="notes-container">
    <div class="notes-header">
      <h3>Quick Notes</h3>
      <button id="clearBtn" class="icon-button" title="Clear all notes">
        <span class="codicon codicon-trash"></span>
      </button>
    </div>
    <div class="notes-editor">
      <textarea 
        id="notesTextarea" 
        placeholder="Jot down quick notes, code snippets, or ideas...&#10;&#10;This is your scratchpad - perfect for:&#10;• Debugging notes&#10;• Code experiments&#10;• Quick reminders&#10;• Temporary snippets"
        spellcheck="false"
      ></textarea>
    </div>
    <div class="notes-footer">
      <span id="stats">0 characters | 0 lines</span>
      <span id="saveIndicator" class="save-indicator"></span>
    </div>
  </div>

  <script nonce="${nonce}">
    (function() {
      const vscode = acquireVsCodeApi();
      const textarea = document.getElementById('notesTextarea');
      const stats = document.getElementById('stats');
      const saveIndicator = document.getElementById('saveIndicator');
      const clearBtn = document.getElementById('clearBtn');
      
      let autoSaveTimeout;
      let currentText = '';

      // Request initial content
      vscode.postMessage({ type: 'requestContent' });

      // Handle messages from extension
      window.addEventListener('message', event => {
        const message = event.data;
        
        if (message.type === 'contentUpdated' && message.content) {
          currentText = message.content.text;
          textarea.value = currentText;
          updateStats(message.content.characterCount, message.content.lineCount);
        }
      });

      // Handle textarea input
      textarea.addEventListener('input', () => {
        const text = textarea.value;
        
        // Update stats immediately
        const charCount = text.length;
        const lineCount = text.split('\\n').length;
        updateStats(charCount, lineCount);
        
        // Show saving indicator
        saveIndicator.textContent = 'Saving...';
        saveIndicator.classList.add('saving');
        
        // Debounced save
        if (autoSaveTimeout) {
          clearTimeout(autoSaveTimeout);
        }
        
        autoSaveTimeout = setTimeout(() => {
          vscode.postMessage({
            type: 'updateContent',
            text: text
          });
          
          // Show saved indicator
          saveIndicator.textContent = 'Saved';
          saveIndicator.classList.remove('saving');
          saveIndicator.classList.add('saved');
          
          setTimeout(() => {
            saveIndicator.textContent = '';
            saveIndicator.classList.remove('saved');
          }, 2000);
        }, 500);
      });

      // Handle tab key (insert spaces instead of changing focus)
      textarea.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          const spaces = '  '; // 2 spaces
          
          textarea.value = textarea.value.substring(0, start) + spaces + textarea.value.substring(end);
          textarea.selectionStart = textarea.selectionEnd = start + spaces.length;
          
          // Trigger input event to save
          textarea.dispatchEvent(new Event('input'));
        }
      });

      // Handle clear button
      clearBtn.addEventListener('click', () => {
        const confirmed = confirm('Are you sure you want to clear all notes? This cannot be undone.');
        if (confirmed) {
          vscode.postMessage({ type: 'clearContent' });
        }
      });

      // Update statistics display
      function updateStats(charCount, lineCount) {
        stats.textContent = \`\${charCount.toLocaleString()} characters | \${lineCount.toLocaleString()} lines\`;
      }
    })();
  </script>
</body>
</html>`;
  }

  /**
   * Generate a nonce for CSP
   */
  private getNonce(): string {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  }
}
