import * as vscode from 'vscode';
import { QuickLink, IQuickLinkManager } from '../types/quicklink.types';

export class QuickLinkTreeItem extends vscode.TreeItem {
  constructor(
    public readonly link: QuickLink,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(link.label, collapsibleState);
    
    this.id = link.id;
    this.tooltip = link.description || link.target;
    this.description = link.type;
    this.iconPath = new vscode.ThemeIcon(link.icon || this.getDefaultIcon(link.type));
    this.contextValue = 'quicklink';
    
    this.command = {
      command: 'devProductivityHub.openQuickLink',
      title: 'Open Link',
      arguments: [this]
    };
    
    // Add accessibility label for screen readers
    this.accessibilityInformation = {
      label: `Quick link: ${link.label}. Type: ${link.type}. ${link.description || link.target}. Click to open.`,
      role: 'link'
    };
  }

  private getDefaultIcon(type: string): string {
    switch (type) {
      case 'url': return 'link';
      case 'file': return 'file';
      case 'command': return 'terminal';
      default: return 'link';
    }
  }
}

export class QuickLinkTreeProvider implements vscode.TreeDataProvider<QuickLinkTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<QuickLinkTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(private readonly linkManager: IQuickLinkManager) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: QuickLinkTreeItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: QuickLinkTreeItem): Promise<QuickLinkTreeItem[]> {
    if (element) {
      return [];
    }

    const links = await this.linkManager.getLinks();
    const items = links.map(
      link => new QuickLinkTreeItem(link, vscode.TreeItemCollapsibleState.None)
    );

    return items;
  }
}
