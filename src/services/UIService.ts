import * as vscode from 'vscode';

/**
 * Notification type for displaying messages to the user
 */
export type NotificationType = 'info' | 'warning' | 'error';

/**
 * Interface for the UI Service
 * Provides factory methods for creating VS Code UI components
 */
export interface IUIService {
  /**
   * Create a webview panel
   * @param viewId Unique identifier for the webview
   * @param title Title displayed in the panel
   * @param content HTML content for the webview
   * @param options Optional webview options
   * @returns The created webview panel
   */
  createWebview(
    viewId: string,
    title: string,
    content: string,
    options?: vscode.WebviewOptions & vscode.WebviewPanelOptions
  ): vscode.WebviewPanel;

  /**
   * Create a tree view
   * @param viewId Unique identifier for the tree view
   * @param provider Tree data provider
   * @param options Optional tree view options
   * @returns The created tree view
   */
  createTreeView<T>(
    viewId: string,
    provider: vscode.TreeDataProvider<T>,
    options?: vscode.TreeViewOptions<T>
  ): vscode.TreeView<T>;

  /**
   * Create a status bar item
   * @param id Unique identifier for the status bar item
   * @param alignment Alignment in the status bar
   * @param priority Optional priority for positioning
   * @returns The created status bar item
   */
  createStatusBarItem(
    id: string,
    alignment: vscode.StatusBarAlignment,
    priority?: number
  ): vscode.StatusBarItem;

  /**
   * Show a notification message to the user
   * @param message Message to display
   * @param type Type of notification (info, warning, error)
   * @param actions Optional action buttons
   * @returns Promise that resolves to the selected action or undefined
   */
  showNotification(
    message: string,
    type: NotificationType,
    ...actions: string[]
  ): Thenable<string | undefined>;
}

/**
 * Implementation of the UI Service
 * Wraps VS Code's UI APIs with consistent factory methods
 */
export class UIService implements IUIService {
  createWebview(
    viewId: string,
    title: string,
    content: string,
    options?: vscode.WebviewOptions & vscode.WebviewPanelOptions
  ): vscode.WebviewPanel {
    const panel = vscode.window.createWebviewPanel(
      viewId,
      title,
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        ...options
      }
    );

    panel.webview.html = content;
    return panel;
  }

  createTreeView<T>(
    viewId: string,
    provider: vscode.TreeDataProvider<T>,
    options?: vscode.TreeViewOptions<T>
  ): vscode.TreeView<T> {
    return vscode.window.createTreeView(viewId, {
      treeDataProvider: provider,
      ...options
    });
  }

  createStatusBarItem(
    id: string,
    alignment: vscode.StatusBarAlignment,
    priority?: number
  ): vscode.StatusBarItem {
    return vscode.window.createStatusBarItem(id, alignment, priority);
  }

  showNotification(
    message: string,
    type: NotificationType,
    ...actions: string[]
  ): Thenable<string | undefined> {
    switch (type) {
      case 'info':
        return vscode.window.showInformationMessage(message, ...actions);
      case 'warning':
        return vscode.window.showWarningMessage(message, ...actions);
      case 'error':
        return vscode.window.showErrorMessage(message, ...actions);
      default:
        return vscode.window.showInformationMessage(message, ...actions);
    }
  }
}
