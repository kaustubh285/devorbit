import * as vscode from 'vscode';
import { Snippet, Shortcut } from '../types/snippet.types';
import { getNonce, generateCSP, escapeHtml } from '../utils/security';

/**
 * Snippet Bar Webview Provider
 * Manages the webview for the horizontal snippet bar
 */
export class SnippetBarProvider {
  private panel: vscode.WebviewPanel | undefined;
  private snippets: Snippet[] = [];
  private shortcuts: Shortcut[] = [];

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly onSnippetClick: (id: string) => void,
    private readonly onShortcutClick: (id: string) => void,
    private readonly onAddClick: () => void,
    private readonly onEditClick: (id: string, type: 'snippet' | 'shortcut') => void,
    private readonly onDeleteClick: (id: string, type: 'snippet' | 'shortcut') => void
  ) {}

  /**
   * Show or create the snippet bar webview
   */
  public show(snippets: Snippet[], shortcuts: Shortcut[]): void {
    this.snippets = snippets;
    this.shortcuts = shortcuts;

    if (this.panel) {
      this.panel.reveal(vscode.ViewColumn.One);
      this.updateContent();
    } else {
      this.createPanel();
    }
  }

  /**
   * Update the snippet bar content
   */
  public update(snippets: Snippet[], shortcuts: Shortcut[]): void {
    this.snippets = snippets;
    this.shortcuts = shortcuts;
    
    if (this.panel) {
      this.updateContent();
    }
  }

  /**
   * Dispose the webview panel
   */
  public dispose(): void {
    if (this.panel) {
      this.panel.dispose();
      this.panel = undefined;
    }
  }

  /**
   * Create the webview panel
   */
  private createPanel(): void {
    this.panel = vscode.window.createWebviewPanel(
      'devProductivityHub.snippetBar',
      'Snippet Bar',
      {
        viewColumn: vscode.ViewColumn.One,
        preserveFocus: true
      },
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [this.extensionUri]
      }
    );

    // Set up message handling
    this.panel.webview.onDidReceiveMessage(
      message => this.handleMessage(message),
      undefined,
      []
    );

    // Clean up when panel is disposed
    this.panel.onDidDispose(
      () => {
        this.panel = undefined;
      },
      undefined,
      []
    );

    this.updateContent();
  }

  /**
   * Update the webview content
   */
  private updateContent(): void {
    if (!this.panel) {
      return;
    }

    this.panel.webview.html = this.getHtmlContent();
  }

  /**
   * Handle messages from the webview
   */
  private handleMessage(message: { command: string; id?: string; type?: 'snippet' | 'shortcut' }): void {
    switch (message.command) {
      case 'snippetClick':
        if (message.id) {
          this.onSnippetClick(message.id);
        }
        break;
      case 'shortcutClick':
        if (message.id) {
          this.onShortcutClick(message.id);
        }
        break;
      case 'addClick':
        this.onAddClick();
        break;
      case 'editClick':
        if (message.id && message.type) {
          this.onEditClick(message.id, message.type);
        }
        break;
      case 'deleteClick':
        if (message.id && message.type) {
          this.onDeleteClick(message.id, message.type);
        }
        break;
    }
  }

  /**
   * Generate HTML content for the webview
   */
  private getHtmlContent(): string {
    if (!this.panel) {
      return '';
    }

    const nonce = getNonce();
    const csp = generateCSP(this.panel.webview, nonce, {
      allowImages: true,
      allowFonts: true
    });

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="${csp}">
  <title>Snippet Bar</title>
  <style nonce="${nonce}">
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
      color: var(--vscode-foreground);
      background-color: var(--vscode-editor-background);
      overflow-x: auto;
      overflow-y: hidden;
      padding: 8px;
    }

    .snippet-bar {
      display: flex;
      gap: 8px;
      align-items: center;
      min-height: 40px;
      role: toolbar;
    }

    .snippet-item,
    .shortcut-item,
    .add-button {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      background-color: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      border: 1px solid var(--vscode-button-border);
      border-radius: 4px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.2s;
      position: relative;
    }

    .snippet-item:hover,
    .shortcut-item:hover {
      background-color: var(--vscode-button-secondaryHoverBackground);
    }

    .snippet-item:focus-visible,
    .shortcut-item:focus-visible,
    .add-button:focus-visible {
      outline: 2px solid var(--vscode-focusBorder);
      outline-offset: 2px;
    }

    .add-button {
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      font-weight: 500;
    }

    .add-button:hover {
      background-color: var(--vscode-button-hoverBackground);
    }

    .item-icon {
      font-size: 14px;
    }

    .item-label {
      font-size: 13px;
    }

    .context-menu {
      position: absolute;
      top: 100%;
      right: 0;
      margin-top: 4px;
      background-color: var(--vscode-menu-background);
      border: 1px solid var(--vscode-menu-border);
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
      z-index: 1000;
      display: none;
      min-width: 120px;
    }

    .context-menu.show {
      display: block;
    }

    .context-menu-item {
      padding: 6px 12px;
      cursor: pointer;
      font-size: 13px;
    }

    .context-menu-item:hover {
      background-color: var(--vscode-menu-selectionBackground);
      color: var(--vscode-menu-selectionForeground);
    }

    .context-menu-item:focus-visible {
      outline: 1px solid var(--vscode-focusBorder);
      outline-offset: -1px;
    }

    .divider {
      width: 1px;
      height: 24px;
      background-color: var(--vscode-panel-border);
      margin: 0 4px;
    }

    .tooltip {
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      margin-bottom: 8px;
      padding: 4px 8px;
      background-color: var(--vscode-editorHoverWidget-background);
      border: 1px solid var(--vscode-editorHoverWidget-border);
      border-radius: 4px;
      font-size: 12px;
      white-space: pre-wrap;
      max-width: 300px;
      z-index: 999;
      display: none;
      pointer-events: none;
    }

    .snippet-item:hover .tooltip,
    .shortcut-item:hover .tooltip,
    .snippet-item:focus .tooltip,
    .shortcut-item:focus .tooltip {
      display: block;
    }

    /* High contrast theme support */
    @media (prefers-contrast: high) {
      .snippet-item,
      .shortcut-item,
      .add-button {
        border: 2px solid var(--vscode-contrastBorder, var(--vscode-button-border));
      }
      
      .context-menu {
        border: 2px solid var(--vscode-contrastBorder, var(--vscode-menu-border));
      }
    }
  </style>
</head>
<body>
  <div class="snippet-bar" id="snippetBar" role="toolbar" aria-label="Snippet and shortcut toolbar">
    ${this.renderItems()}
  </div>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    let activeContextMenu = null;

    // Make items keyboard accessible
    document.querySelectorAll('.snippet-item, .shortcut-item, .add-button').forEach(item => {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
    });

    // Handle snippet/shortcut clicks
    document.addEventListener('click', (e) => {
      const target = e.target.closest('.snippet-item, .shortcut-item');
      
      // Close any open context menu
      if (activeContextMenu && !e.target.closest('.context-menu')) {
        activeContextMenu.classList.remove('show');
        activeContextMenu = null;
      }

      if (target && !e.target.closest('.context-menu')) {
        const id = target.dataset.id;
        const type = target.classList.contains('snippet-item') ? 'snippet' : 'shortcut';
        
        if (type === 'snippet') {
          vscode.postMessage({ command: 'snippetClick', id });
        } else {
          vscode.postMessage({ command: 'shortcutClick', id });
        }
      }
    });

    // Handle keyboard navigation
    document.addEventListener('keydown', (e) => {
      const target = e.target.closest('.snippet-item, .shortcut-item, .add-button');
      
      if (target && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        target.click();
      }
    });

    // Handle right-click context menu
    document.addEventListener('contextmenu', (e) => {
      const target = e.target.closest('.snippet-item, .shortcut-item');
      
      if (target) {
        e.preventDefault();
        
        // Close any existing context menu
        if (activeContextMenu) {
          activeContextMenu.classList.remove('show');
        }
        
        const menu = target.querySelector('.context-menu');
        if (menu) {
          menu.classList.add('show');
          activeContextMenu = menu;
        }
      }
    });

    // Handle context menu item clicks
    document.addEventListener('click', (e) => {
      const menuItem = e.target.closest('.context-menu-item');
      
      if (menuItem) {
        e.stopPropagation();
        const action = menuItem.dataset.action;
        const item = menuItem.closest('.snippet-item, .shortcut-item');
        const id = item.dataset.id;
        const type = item.classList.contains('snippet-item') ? 'snippet' : 'shortcut';
        
        if (action === 'edit') {
          vscode.postMessage({ command: 'editClick', id, type });
        } else if (action === 'delete') {
          vscode.postMessage({ command: 'deleteClick', id, type });
        }
        
        // Close context menu
        const menu = menuItem.closest('.context-menu');
        if (menu) {
          menu.classList.remove('show');
          activeContextMenu = null;
        }
      }
    });

    // Handle add button click
    document.addEventListener('click', (e) => {
      if (e.target.closest('.add-button')) {
        vscode.postMessage({ command: 'addClick' });
      }
    });
  </script>
</body>
</html>`;
  }

  /**
   * Render snippet and shortcut items
   */
  private renderItems(): string {
    const snippetItems = this.snippets.map(s => this.renderSnippet(s)).join('');
    const shortcutItems = this.shortcuts.map(s => this.renderShortcut(s)).join('');
    
    const divider = (snippetItems && shortcutItems) ? '<div class="divider"></div>' : '';
    
    return `
      ${snippetItems}
      ${divider}
      ${shortcutItems}
      <button class="add-button">
        <span class="item-icon">+</span>
        <span class="item-label">Add</span>
      </button>
    `;
  }

  /**
   * Render a snippet item
   */
  private renderSnippet(snippet: Snippet): string {
    const icon = escapeHtml(snippet.icon || 'code');
    const tooltip = escapeHtml(snippet.content.substring(0, 200));
    const ariaLabel = `Snippet: ${escapeHtml(snippet.label)}${snippet.language ? ` for ${escapeHtml(snippet.language)}` : ''}. Click to insert.`;
    
    return `
      <div class="snippet-item" data-id="${escapeHtml(snippet.id)}" aria-label="${ariaLabel}">
        <span class="item-icon codicon codicon-${icon}" aria-hidden="true"></span>
        <span class="item-label">${escapeHtml(snippet.label)}</span>
        <div class="tooltip" role="tooltip">${tooltip}</div>
        <div class="context-menu" role="menu" aria-label="Snippet actions">
          <div class="context-menu-item" data-action="edit" role="menuitem" tabindex="0">Edit</div>
          <div class="context-menu-item" data-action="delete" role="menuitem" tabindex="0">Delete</div>
        </div>
      </div>
    `;
  }

  /**
   * Render a shortcut item
   */
  private renderShortcut(shortcut: Shortcut): string {
    const icon = escapeHtml(shortcut.icon || 'symbol-method');
    const ariaLabel = `Shortcut: ${escapeHtml(shortcut.label)}. Executes ${escapeHtml(shortcut.command)}. Click to run.`;
    
    return `
      <div class="shortcut-item" data-id="${escapeHtml(shortcut.id)}" aria-label="${ariaLabel}">
        <span class="item-icon codicon codicon-${icon}" aria-hidden="true"></span>
        <span class="item-label">${escapeHtml(shortcut.label)}</span>
        <div class="tooltip" role="tooltip">${escapeHtml(shortcut.command)}</div>
        <div class="context-menu" role="menu" aria-label="Shortcut actions">
          <div class="context-menu-item" data-action="edit" role="menuitem" tabindex="0">Edit</div>
          <div class="context-menu-item" data-action="delete" role="menuitem" tabindex="0">Delete</div>
        </div>
      </div>
    `;
  }
}
