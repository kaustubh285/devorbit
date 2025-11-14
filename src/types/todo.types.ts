/**
 * Priority levels for todo items
 */
export type TodoPriority = 'low' | 'medium' | 'high';

/**
 * Todo item interface
 * Represents a single task in the todo list
 */
export interface TodoItem {
  /** Unique identifier for the todo item */
  id: string;
  
  /** Title/summary of the todo */
  title: string;
  
  /** Optional detailed description */
  description?: string;
  
  /** Whether the todo is completed */
  completed: boolean;
  
  /** Timestamp when the todo was created */
  createdAt: Date;
  
  /** Timestamp when the todo was last updated */
  updatedAt: Date;
  
  /** Optional tags for categorization */
  tags?: string[];
  
  /** Priority level of the todo */
  priority?: TodoPriority;
}

/**
 * Interface for Todo Manager
 * Manages CRUD operations for todo items
 */
export interface ITodoManager {
  /**
   * Get all todo items
   * @returns Promise resolving to array of todo items
   */
  getTodos(): Promise<TodoItem[]>;
  
  /**
   * Add a new todo item
   * @param title Title of the todo
   * @param description Optional description
   * @returns Promise resolving to the created todo item
   */
  addTodo(title: string, description?: string): Promise<TodoItem>;
  
  /**
   * Update an existing todo item
   * @param id ID of the todo to update
   * @param updates Partial todo item with fields to update
   * @returns Promise resolving to the updated todo item
   */
  updateTodo(id: string, updates: Partial<TodoItem>): Promise<TodoItem>;
  
  /**
   * Delete a todo item
   * @param id ID of the todo to delete
   * @returns Promise resolving when deletion is complete
   */
  deleteTodo(id: string): Promise<void>;
  
  /**
   * Toggle the completion status of a todo item
   * @param id ID of the todo to toggle
   * @returns Promise resolving to the updated todo item
   */
  toggleComplete(id: string): Promise<TodoItem>;
}
