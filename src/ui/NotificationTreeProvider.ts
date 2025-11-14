import * as vscode from 'vscode';
import { Notification, NotificationPriority, NotificationSource } from '../types/notification.types';
import { INotificationManager } from '../types/notification.types';

/**
 * Tree item representing a notification in the tree view
 */
export class NotificationTreeItem extends vscode.TreeItem {
  constructor(
    public readonly notification: Notification,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(notification.title, collapsibleState);
    
    this.id = notification.id;
    this.description = this.createDescription();
    this.tooltip = this.createTooltip();
    this.iconPath = this.getIconForSource(notification.source);
    this.contextValue = notification.dismissed ? 'notificationDismissed' : 'notificationActive';
    
    // Add command to open link if available
    if (notification.link) {
      this.command = {
        command: 'devProductivityHub.openNotificationLink',
        title: 'Open Link',
        arguments: [notification.link]
      };
    }
    
    // Apply styling for dismissed notifications
    if (notification.dismissed) {
      this.resourceUri = vscode.Uri.parse(`notification:${notification.id}`);
    }
    
    // Add accessibility label for screen readers
    this.accessibilityInformation = {
      label: this.createAccessibilityLabel(),
      role: 'listitem'
    };
  }

  /**
   * Create accessibility label for screen readers
   */
  private createAccessibilityLabel(): string {
    const parts: string[] = [];
    
    // Priority and source
    parts.push(`${this.notification.priority} priority notification from ${this.notification.source}`);
    
    // Title
    parts.push(this.notification.title);
    
    // Message
    parts.push(this.notification.message);
    
    // Time
    const timeAgo = this.getTimeAgo(this.notification.timestamp);
    parts.push(`Received ${timeAgo}`);
    
    // Status
    if (this.notification.dismissed) {
      parts.push('Dismissed');
    }
    
    // Link availability
    if (this.notification.link) {
      parts.push('Click to open link');
    }
    
    return parts.join('. ');
  }

  /**
   * Create description with timestamp and priority
   */
  private createDescription(): string {
    const parts: string[] = [];
    
    // Add priority badge
    const priorityBadge = this.getPriorityBadge(this.notification.priority);
    parts.push(priorityBadge);
    
    // Add timestamp
    const timeAgo = this.getTimeAgo(this.notification.timestamp);
    parts.push(timeAgo);
    
    return parts.join(' • ');
  }

  /**
   * Create tooltip with notification details
   */
  private createTooltip(): string {
    const parts: string[] = [
      this.notification.title,
      '',
      this.notification.message
    ];
    
    parts.push('', `Source: ${this.notification.source}`);
    parts.push(`Priority: ${this.notification.priority}`);
    parts.push(`Time: ${this.notification.timestamp.toLocaleString()}`);
    
    if (this.notification.link) {
      parts.push('', `Link: ${this.notification.link}`);
    }
    
    if (this.notification.dismissed) {
      parts.push('', 'Status: Dismissed');
    }
    
    return parts.join('\n');
  }

  /**
   * Get icon based on notification source
   */
  private getIconForSource(source: NotificationSource): vscode.ThemeIcon {
    switch (source) {
      case 'sentry':
        return new vscode.ThemeIcon('bug', new vscode.ThemeColor('testing.iconFailed'));
      case 'github':
        return new vscode.ThemeIcon('github', new vscode.ThemeColor('charts.blue'));
      case 'focus':
        return new vscode.ThemeIcon('watch', new vscode.ThemeColor('charts.green'));
      case 'system':
        return new vscode.ThemeIcon('info', new vscode.ThemeColor('charts.yellow'));
      default:
        return new vscode.ThemeIcon('bell');
    }
  }

  /**
   * Get priority badge text
   */
  private getPriorityBadge(priority: NotificationPriority): string {
    switch (priority) {
      case 'high':
        return '🔴 High';
      case 'medium':
        return '🟡 Medium';
      case 'low':
        return '🟢 Low';
      default:
        return '';
    }
  }

  /**
   * Get human-readable time ago string
   */
  private getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  }
}

/**
 * Tree data provider for notification history
 * Implements VS Code's TreeDataProvider interface
 */
export class NotificationTreeProvider implements vscode.TreeDataProvider<NotificationTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<NotificationTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;
  
  private filterSource?: NotificationSource;

  constructor(private readonly notificationManager: INotificationManager) {}

  /**
   * Refresh the tree view
   */
  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  /**
   * Set filter by source
   */
  setSourceFilter(source?: NotificationSource): void {
    this.filterSource = source;
    this.refresh();
  }

  /**
   * Clear source filter
   */
  clearFilter(): void {
    this.filterSource = undefined;
    this.refresh();
  }

  /**
   * Get tree item representation
   */
  getTreeItem(element: NotificationTreeItem): vscode.TreeItem {
    return element;
  }

  /**
   * Get children for tree view
   */
  async getChildren(element?: NotificationTreeItem): Promise<NotificationTreeItem[]> {
    // Root level - return all notifications
    if (!element) {
      let notifications = await this.notificationManager.getNotificationHistory();
      
      // Apply source filter if set
      if (this.filterSource) {
        notifications = notifications.filter(n => n.source === this.filterSource);
      }
      
      // Sort by timestamp (newest first)
      notifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      
      return notifications.map(notification => 
        new NotificationTreeItem(notification, vscode.TreeItemCollapsibleState.None)
      );
    }
    
    // No nested items
    return [];
  }

  /**
   * Get parent of an element (not used in flat list)
   */
  getParent(): vscode.ProviderResult<NotificationTreeItem> {
    return null;
  }
}
