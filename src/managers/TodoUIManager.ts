import * as vscode from 'vscode';
import { ITodoManager, TodoItem, TodoPriority } from '../types/todo.types';
import { TodoTreeProvider, TodoTreeItem } from '../ui/TodoTreeProvider';
import { IUIService } from '../services/UIService';

/**
 * Filter options for todo list
 */
export type TodoFilter = 'all' | 'active' | 'completed';

/**
 * Sort options for todo list
 */
export type TodoSort = 'createdDate' | 'updatedDate' | 'priority' | 'title';

/**
 * Todo UI Manager
 * Handles UI interactions and commands for the todo feature
 */
export class TodoUIManager {
  private treeView: vscode.TreeView<TodoTreeItem>;
  private treeProvider: TodoTreeProvider;
  private currentFilter: TodoFilter = 'all';
  private currentSort: TodoSort = 'createdDate';

  constructor(
    private readonly todoManager: ITodoManager,
    private readonly uiService: IUIService,
    private readonly context: vscode.ExtensionContext
  ) {
    // Create tree provider and view
    this.treeProvider = new TodoTreeProvider(todoManager);
    this.treeView = vscode.window.createTreeView(
      'devProductivityHub.todoView',
      {
        treeDataProvider: this.treeProvider,
        showCollapseAll: false,
        canSelectMany: false,
        dragAndDropController: this.createDragAndDropController()
      }
    );

    // Register commands
    this.registerCommands();
    
    // Listen to checkbox changes
    this.treeView.onDidChangeCheckboxState(async (e) => {
      for (const [item, state] of e.items) {
        if (item instanceof TodoTreeItem) {
          const shouldBeCompleted = state === vscode.TreeItemCheckboxState.Checked;
          if (item.todo.completed !== shouldBeCompleted) {
            await this.toggleTodoComplete(item.todo.id);
          }
        }
      }
    });

    // Add to subscriptions
    context.subscriptions.push(this.treeView);
  }

  /**
   * Register all todo-related commands
   */
  private registerCommands(): void {
    // Add todo command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.addTodo', async () => {
        await this.addTodo();
      })
    );

    // Edit todo command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.editTodo', async (item: TodoTreeItem) => {
        if (item && item.todo) {
          await this.editTodo(item.todo);
        }
      })
    );

    // Delete todo command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.deleteTodo', async (item: TodoTreeItem) => {
        if (item && item.todo) {
          await this.deleteTodo(item.todo.id);
        }
      })
    );

    // Toggle complete command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.toggleTodoComplete', async (item: TodoTreeItem) => {
        if (item && item.todo) {
          await this.toggleTodoComplete(item.todo.id);
        }
      })
    );

    // Set priority commands
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.setTodoPriority', async (item: TodoTreeItem) => {
        if (item && item.todo) {
          await this.setTodoPriority(item.todo);
        }
      })
    );

    // Filter commands
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.filterTodos', async () => {
        await this.filterTodos();
      })
    );

    // Sort commands
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.sortTodos', async () => {
        await this.sortTodos();
      })
    );

    // Refresh command
    this.context.subscriptions.push(
      vscode.commands.registerCommand('devProductivityHub.refreshTodos', () => {
        this.refresh();
      })
    );
  }

  /**
   * Add a new todo
   */
  private async addTodo(): Promise<void> {
    const title = await vscode.window.showInputBox({
      prompt: 'Enter todo title',
      placeHolder: 'Todo title',
      validateInput: (value) => {
        return value.trim().length === 0 ? 'Title cannot be empty' : null;
      }
    });

    if (!title) {
      return;
    }

    const description = await vscode.window.showInputBox({
      prompt: 'Enter todo description (optional)',
      placeHolder: 'Description'
    });

    try {
      await this.todoManager.addTodo(title, description);
      this.refresh();
      this.uiService.showNotification('Todo added successfully', 'info');
    } catch (error) {
      this.uiService.showNotification(
        `Failed to add todo: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      );
    }
  }

  /**
   * Edit an existing todo
   */
  private async editTodo(todo: TodoItem): Promise<void> {
    const title = await vscode.window.showInputBox({
      prompt: 'Edit todo title',
      value: todo.title,
      validateInput: (value) => {
        return value.trim().length === 0 ? 'Title cannot be empty' : null;
      }
    });

    if (title === undefined) {
      return; // User cancelled
    }

    const description = await vscode.window.showInputBox({
      prompt: 'Edit todo description (optional)',
      value: todo.description || ''
    });

    try {
      await this.todoManager.updateTodo(todo.id, {
        title,
        description: description || undefined
      });
      this.refresh();
      this.uiService.showNotification('Todo updated successfully', 'info');
    } catch (error) {
      this.uiService.showNotification(
        `Failed to update todo: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      );
    }
  }

  /**
   * Delete a todo
   */
  private async deleteTodo(id: string): Promise<void> {
    const confirm = await vscode.window.showWarningMessage(
      'Are you sure you want to delete this todo?',
      { modal: true },
      'Delete'
    );

    if (confirm !== 'Delete') {
      return;
    }

    try {
      await this.todoManager.deleteTodo(id);
      this.refresh();
      this.uiService.showNotification('Todo deleted successfully', 'info');
    } catch (error) {
      this.uiService.showNotification(
        `Failed to delete todo: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      );
    }
  }

  /**
   * Toggle todo completion status
   */
  private async toggleTodoComplete(id: string): Promise<void> {
    try {
      await this.todoManager.toggleComplete(id);
      this.refresh();
    } catch (error) {
      this.uiService.showNotification(
        `Failed to toggle todo: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      );
    }
  }

  /**
   * Set todo priority
   */
  private async setTodoPriority(todo: TodoItem): Promise<void> {
    const priority = await vscode.window.showQuickPick(
      [
        { label: 'High', value: 'high' as TodoPriority },
        { label: 'Medium', value: 'medium' as TodoPriority },
        { label: 'Low', value: 'low' as TodoPriority }
      ],
      {
        placeHolder: `Current priority: ${todo.priority || 'none'}`
      }
    );

    if (!priority) {
      return;
    }

    try {
      await this.todoManager.updateTodo(todo.id, { priority: priority.value });
      this.refresh();
      this.uiService.showNotification('Priority updated successfully', 'info');
    } catch (error) {
      this.uiService.showNotification(
        `Failed to update priority: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      );
    }
  }

  /**
   * Filter todos
   */
  private async filterTodos(): Promise<void> {
    const filter = await vscode.window.showQuickPick(
      [
        { label: 'All', value: 'all' as TodoFilter },
        { label: 'Active', value: 'active' as TodoFilter },
        { label: 'Completed', value: 'completed' as TodoFilter }
      ],
      {
        placeHolder: `Current filter: ${this.currentFilter}`
      }
    );

    if (!filter) {
      return;
    }

    this.currentFilter = filter.value;
    this.refresh();
  }

  /**
   * Sort todos
   */
  private async sortTodos(): Promise<void> {
    const sort = await vscode.window.showQuickPick(
      [
        { label: 'Created Date', value: 'createdDate' as TodoSort },
        { label: 'Updated Date', value: 'updatedDate' as TodoSort },
        { label: 'Priority', value: 'priority' as TodoSort },
        { label: 'Title', value: 'title' as TodoSort }
      ],
      {
        placeHolder: `Current sort: ${this.currentSort}`
      }
    );

    if (!sort) {
      return;
    }

    this.currentSort = sort.value;
    this.refresh();
  }

  /**
   * Create drag and drop controller for reordering
   */
  private createDragAndDropController(): vscode.TreeDragAndDropController<TodoTreeItem> {
    return {
      dragMimeTypes: ['application/vnd.code.tree.devProductivityHub.todoView'],
      dropMimeTypes: ['application/vnd.code.tree.devProductivityHub.todoView'],
      
      handleDrag: (source: readonly TodoTreeItem[], dataTransfer: vscode.DataTransfer) => {
        dataTransfer.set(
          'application/vnd.code.tree.devProductivityHub.todoView',
          new vscode.DataTransferItem(source.map(item => item.todo.id))
        );
      },
      
      handleDrop: async (target: TodoTreeItem | undefined, dataTransfer: vscode.DataTransfer) => {
        // Basic drag and drop support - can be enhanced with reordering logic
        const transferItem = dataTransfer.get('application/vnd.code.tree.devProductivityHub.todoView');
        if (!transferItem) {
          return;
        }
        
        // For now, just refresh the view
        // Full reordering implementation would require storing order in TodoItem
        this.refresh();
      }
    };
  }

  /**
   * Refresh the tree view
   */
  refresh(): void {
    this.treeProvider.refresh();
  }

  /**
   * Dispose resources
   */
  dispose(): void {
    this.treeView.dispose();
  }
}
