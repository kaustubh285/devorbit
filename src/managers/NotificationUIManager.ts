import * as vscode from 'vscode';
import { INotificationManager } from '../types/notification.types';
import { NotificationSource } from '../types/notification.types';
import { IUIService } from '../services/UIService';
import { NotificationTreeProvider, NotificationTreeItem } from '../ui/NotificationTreeProvider';

/**
 * Notification UI Manager
 * Manages the notification history tree view and related UI interactions
 */
export class NotificationUIManager {
  private treeView?: vscode.TreeView<NotificationTreeItem>;
  private treeProvider: NotificationTreeProvider;

  constructor(
    private readonly notificationManager: INotificationManager,
    private readonly uiService: IUIService,
    private readonly context: vscode.ExtensionContext
  ) {
    this.treeProvider = new NotificationTreeProvider(notificationManager);
  }

  /**
   * Initialize the notification UI components
   */
  initialize(): void {
    // Create tree view
    this.treeView = vscode.window.createTreeView(
      'devProductivityHub.notificationHistory',
      {
        treeDataProvider: this.treeProvider,
        showCollapseAll: false,
        canSelectMany: false
      }
    );

    // Register commands
    this.registerCommands();

    // Add to subscriptions
    this.context.subscriptions.push(this.treeView);
  }

  /**
   * Register notification-related commands
   */
  private registerCommands(): void {
    // Refresh notification history
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.refreshNotifications',
        () => this.refresh()
      )
    );

    // Dismiss notification
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.dismissNotification',
        async (item) => {
          if (item && item.notification) {
            await this.notificationManager.dismissNotification(item.notification.id);
            this.refresh();
          }
        }
      )
    );

    // Clear all notifications
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.clearAllNotifications',
        async () => {
          const result = await vscode.window.showWarningMessage(
            'Are you sure you want to clear all notification history?',
            'Yes',
            'No'
          );
          
          if (result === 'Yes') {
            await this.notificationManager.clearHistory();
            this.refresh();
            await vscode.window.showInformationMessage('Notification history cleared');
          }
        }
      )
    );

    // Open notification link
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.openNotificationLink',
        async (link: string) => {
          if (link) {
            await vscode.env.openExternal(vscode.Uri.parse(link));
          }
        }
      )
    );

    // Filter by source
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.filterNotificationsBySource',
        async () => {
          const sources: NotificationSource[] = ['sentry', 'github', 'focus', 'system'];
          const items = [
            { label: 'All', value: undefined },
            ...sources.map(source => ({
              label: this.capitalizeFirst(source),
              value: source
            }))
          ];

          const selected = await vscode.window.showQuickPick(items, {
            placeHolder: 'Filter notifications by source'
          });

          if (selected) {
            if (selected.value) {
              this.treeProvider.setSourceFilter(selected.value);
            } else {
              this.treeProvider.clearFilter();
            }
          }
        }
      )
    );

    // Filter by Sentry
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.filterNotificationsBySentry',
        () => {
          this.treeProvider.setSourceFilter('sentry');
        }
      )
    );

    // Filter by GitHub
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.filterNotificationsByGitHub',
        () => {
          this.treeProvider.setSourceFilter('github');
        }
      )
    );

    // Filter by Focus
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.filterNotificationsByFocus',
        () => {
          this.treeProvider.setSourceFilter('focus');
        }
      )
    );

    // Clear filter
    this.context.subscriptions.push(
      vscode.commands.registerCommand(
        'devProductivityHub.clearNotificationFilter',
        () => {
          this.treeProvider.clearFilter();
        }
      )
    );
  }

  /**
   * Refresh the notification tree view
   */
  refresh(): void {
    this.treeProvider.refresh();
  }

  /**
   * Capitalize first letter of a string
   */
  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    this.treeView?.dispose();
  }
}
