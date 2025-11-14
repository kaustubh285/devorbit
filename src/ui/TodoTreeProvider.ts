import * as vscode from 'vscode';
import { TodoItem, TodoPriority } from '../types/todo.types';
import { ITodoManager } from '../types/todo.types';

/**
 * Tree item representing a todo in the tree view
 */
export class TodoTreeItem extends vscode.TreeItem {
  constructor(
    public readonly todo: TodoItem,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(todo.title, collapsibleState);
    
    this.id = todo.id;
    this.description = this.createDescription();
    this.tooltip = this.createTooltip();
    this.iconPath = this.getIconForPriority(todo.priority);
    this.contextValue = todo.completed ? 'todoCompleted' : 'todoActive';
    
    // Add checkbox decoration
    this.checkboxState = todo.completed 
      ? vscode.TreeItemCheckboxState.Checked 
      : vscode.TreeItemCheckboxState.Unchecked;
    
    // Strike through completed items using description
    if (todo.completed) {
      this.resourceUri = vscode.Uri.parse(`todo:${todo.id}`);
    }
    
    // Add accessibility label for screen readers
    this.accessibilityInformation = {
      label: this.createAccessibilityLabel(),
      role: 'checkbox'
    };
  }

  /**
   * Create accessibility label for screen readers
   */
  private createAccessibilityLabel(): string {
    const parts: string[] = [];
    
    // Status
    parts.push(this.todo.completed ? 'Completed' : 'Active');
    
    // Priority
    if (this.todo.priority) {
      parts.push(`${this.todo.priority} priority`);
    }
    
    // Title
    parts.push(`todo: ${this.todo.title}`);
    
    // Description
    if (this.todo.description) {
      parts.push(this.todo.description);
    }
    
    // Tags
    if (this.todo.tags && this.todo.tags.length > 0) {
      parts.push(`Tagged: ${this.todo.tags.join(', ')}`);
    }
    
    return parts.join('. ');
  }

  /**
   * Create description with created date
   */
  private createDescription(): string {
    const parts: string[] = [];
    
    // Add created date
    const createdDate = this.todo.createdAt.toLocaleDateString();
    parts.push(createdDate);
    
    // Add custom description if available
    if (this.todo.description) {
      parts.push(this.todo.description);
    }
    
    return parts.join(' • ');
  }

  /**
   * Create tooltip with todo details
   */
  private createTooltip(): string {
    const parts: string[] = [this.todo.title];
    
    if (this.todo.description) {
      parts.push('', this.todo.description);
    }
    
    if (this.todo.priority) {
      parts.push('', `Priority: ${this.todo.priority}`);
    }
    
    if (this.todo.tags && this.todo.tags.length > 0) {
      parts.push(`Tags: ${this.todo.tags.join(', ')}`);
    }
    
    parts.push('', `Created: ${this.todo.createdAt.toLocaleString()}`);
    parts.push(`Updated: ${this.todo.updatedAt.toLocaleString()}`);
    
    return parts.join('\n');
  }

  /**
   * Get icon based on priority level
   */
  private getIconForPriority(priority?: TodoPriority): vscode.ThemeIcon {
    switch (priority) {
      case 'high':
        return new vscode.ThemeIcon('arrow-up', new vscode.ThemeColor('testing.iconFailed'));
      case 'medium':
        return new vscode.ThemeIcon('dash', new vscode.ThemeColor('testing.iconQueued'));
      case 'low':
        return new vscode.ThemeIcon('arrow-down', new vscode.ThemeColor('testing.iconPassed'));
      default:
        return new vscode.ThemeIcon('circle-outline');
    }
  }
}

/**
 * Tree data provider for todo items
 * Implements VS Code's TreeDataProvider interface
 */
export class TodoTreeProvider implements vscode.TreeDataProvider<TodoTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<TodoTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(private readonly todoManager: ITodoManager) {}

  /**
   * Refresh the tree view
   */
  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  /**
   * Get tree item representation
   */
  getTreeItem(element: TodoTreeItem): vscode.TreeItem {
    return element;
  }

  /**
   * Get children for tree view
   */
  async getChildren(element?: TodoTreeItem): Promise<TodoTreeItem[]> {
    // Root level - return all todos
    if (!element) {
      const todos = await this.todoManager.getTodos();
      return todos.map(todo => 
        new TodoTreeItem(todo, vscode.TreeItemCollapsibleState.None)
      );
    }
    
    // No nested items
    return [];
  }

  /**
   * Get parent of an element (not used in flat list)
   */
  getParent(_element: TodoTreeItem): vscode.ProviderResult<TodoTreeItem> {
    return null;
  }
}
