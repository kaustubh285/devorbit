import * as vscode from 'vscode';
import { Snippet } from '../types/snippet.types';

/**
 * Tree item for snippet view
 */
export class SnippetTreeItem extends vscode.TreeItem {
  constructor(
    public readonly snippet: Snippet,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(snippet.label, collapsibleState);
    
    this.id = snippet.id;
    this.tooltip = snippet.content.substring(0, 200);
    this.description = snippet.language ? `[${snippet.language}]` : undefined;
    this.iconPath = new vscode.ThemeIcon(snippet.icon || 'code');
    this.contextValue = 'snippet';
    
    // Make it clickable to insert
    this.command = {
      command: 'devProductivityHub.insertSnippet',
      title: 'Insert Snippet',
      arguments: [snippet.id]
    };
    
    // Add accessibility label for screen readers
    this.accessibilityInformation = {
      label: `Snippet: ${snippet.label}${snippet.language ? ` for ${snippet.language}` : ''}. Click to insert. ${snippet.content.substring(0, 100)}`,
      role: 'button'
    };
  }
}

/**
 * Tree Data Provider for Snippets
 */
export class SnippetTreeProvider implements vscode.TreeDataProvider<SnippetTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<SnippetTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(private snippets: Snippet[] = []) {}

  /**
   * Refresh the tree view
   */
  refresh(snippets: Snippet[]): void {
    this.snippets = snippets;
    this._onDidChangeTreeData.fire();
  }

  /**
   * Get tree item
   */
  getTreeItem(element: SnippetTreeItem): vscode.TreeItem {
    return element;
  }

  /**
   * Get children (root level snippets)
   */
  getChildren(element?: SnippetTreeItem): Thenable<SnippetTreeItem[]> {
    if (element) {
      return Promise.resolve([]);
    }

    // Return all snippets as root items
    const items = this.snippets.map(
      snippet => new SnippetTreeItem(snippet, vscode.TreeItemCollapsibleState.None)
    );

    return Promise.resolve(items);
  }
}
