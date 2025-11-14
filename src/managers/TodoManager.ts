import { ITodoManager, TodoItem } from '../types/todo.types';
import { IStorageService } from '../services/StorageService';
import { randomUUID } from 'crypto';
import { sanitizeInput } from '../utils/security';

/**
 * Storage key for todo items in workspace state
 */
const TODO_STORAGE_KEY = 'devhub.todos';

/**
 * Todo Manager implementation
 * Handles CRUD operations and persistence for todo items
 */
export class TodoManager implements ITodoManager {
  constructor(private readonly storageService: IStorageService) {}

  async getTodos(): Promise<TodoItem[]> {
    const data = await this.storageService.get<{ todos: TodoItem[] }>(
      TODO_STORAGE_KEY,
      'workspace'
    );
    
    // Convert date strings back to Date objects
    const todos = data?.todos || [];
    return todos.map(todo => ({
      ...todo,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt)
    }));
  }

  async addTodo(title: string, description?: string): Promise<TodoItem> {
    const todos = await this.getTodos();
    
    // Sanitize user inputs
    const sanitizedTitle = sanitizeInput(title);
    const sanitizedDescription = description ? sanitizeInput(description) : undefined;
    
    if (!sanitizedTitle || sanitizedTitle.length === 0) {
      throw new Error('Todo title cannot be empty');
    }
    
    const newTodo: TodoItem = {
      id: randomUUID(),
      title: sanitizedTitle,
      description: sanitizedDescription,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: [],
      priority: 'medium'
    };
    
    todos.push(newTodo);
    await this.saveTodos(todos);
    
    return newTodo;
  }

  async updateTodo(id: string, updates: Partial<TodoItem>): Promise<TodoItem> {
    const todos = await this.getTodos();
    const index = todos.findIndex(todo => todo.id === id);
    
    if (index === -1) {
      throw new Error(`Todo with id ${id} not found`);
    }
    
    // Sanitize text inputs if they're being updated
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.title !== undefined) {
      sanitizedUpdates.title = sanitizeInput(sanitizedUpdates.title);
      if (!sanitizedUpdates.title || sanitizedUpdates.title.length === 0) {
        throw new Error('Todo title cannot be empty');
      }
    }
    if (sanitizedUpdates.description !== undefined) {
      sanitizedUpdates.description = sanitizeInput(sanitizedUpdates.description);
    }
    if (sanitizedUpdates.tags) {
      sanitizedUpdates.tags = sanitizedUpdates.tags.map(tag => sanitizeInput(tag));
    }
    
    const updatedTodo: TodoItem = {
      ...todos[index],
      ...sanitizedUpdates,
      id: todos[index].id, // Ensure id cannot be changed
      updatedAt: new Date()
    };
    
    todos[index] = updatedTodo;
    await this.saveTodos(todos);
    
    return updatedTodo;
  }

  async deleteTodo(id: string): Promise<void> {
    const todos = await this.getTodos();
    const filteredTodos = todos.filter(todo => todo.id !== id);
    
    if (filteredTodos.length === todos.length) {
      throw new Error(`Todo with id ${id} not found`);
    }
    
    await this.saveTodos(filteredTodos);
  }

  async toggleComplete(id: string): Promise<TodoItem> {
    const todos = await this.getTodos();
    const todo = todos.find(t => t.id === id);
    
    if (!todo) {
      throw new Error(`Todo with id ${id} not found`);
    }
    
    return this.updateTodo(id, { completed: !todo.completed });
  }

  /**
   * Save todos to storage
   * @param todos Array of todo items to save
   */
  private async saveTodos(todos: TodoItem[]): Promise<void> {
    await this.storageService.set(
      TODO_STORAGE_KEY,
      { todos },
      'workspace'
    );
  }
}
