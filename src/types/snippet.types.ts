/**
 * Snippet interface
 * Represents a code snippet that can be inserted into the editor
 */
export interface Snippet {
  /** Unique identifier for the snippet */
  id: string;
  
  /** Display label for the snippet */
  label: string;
  
  /** Content to be inserted */
  content: string;
  
  /** Optional language identifier for language-specific snippets */
  language?: string;
  
  /** Optional icon identifier (VS Code icon name) */
  icon?: string;
  
  /** Optional keyboard shortcut */
  shortcut?: string;
}

/**
 * Shortcut interface
 * Represents a VS Code command shortcut
 */
export interface Shortcut {
  /** Unique identifier for the shortcut */
  id: string;
  
  /** Display label for the shortcut */
  label: string;
  
  /** VS Code command to execute */
  command: string;
  
  /** Optional arguments for the command */
  args?: any[];
  
  /** Optional icon identifier (VS Code icon name) */
  icon?: string;
}

/**
 * Interface for Snippet Manager
 * Manages CRUD operations for snippets and shortcuts
 */
export interface ISnippetManager {
  /**
   * Get all snippets
   * @returns Promise resolving to array of snippets
   */
  getSnippets(): Promise<Snippet[]>;
  
  /**
   * Add a new snippet
   * @param snippet Snippet to add
   * @returns Promise resolving when addition is complete
   */
  addSnippet(snippet: Snippet): Promise<void>;
  
  /**
   * Update an existing snippet
   * @param id ID of the snippet to update
   * @param updates Partial snippet with fields to update
   * @returns Promise resolving when update is complete
   */
  updateSnippet(id: string, updates: Partial<Snippet>): Promise<void>;
  
  /**
   * Delete a snippet
   * @param id ID of the snippet to delete
   * @returns Promise resolving when deletion is complete
   */
  deleteSnippet(id: string): Promise<void>;
  
  /**
   * Insert a snippet at the current cursor position
   * @param id ID of the snippet to insert
   * @returns Promise resolving when insertion is complete
   */
  insertSnippet(id: string): Promise<void>;
  
  /**
   * Get all shortcuts
   * @returns Promise resolving to array of shortcuts
   */
  getShortcuts(): Promise<Shortcut[]>;
  
  /**
   * Add a new shortcut
   * @param shortcut Shortcut to add
   * @returns Promise resolving when addition is complete
   */
  addShortcut(shortcut: Shortcut): Promise<void>;
  
  /**
   * Update an existing shortcut
   * @param id ID of the shortcut to update
   * @param updates Partial shortcut with fields to update
   * @returns Promise resolving when update is complete
   */
  updateShortcut(id: string, updates: Partial<Shortcut>): Promise<void>;
  
  /**
   * Delete a shortcut
   * @param id ID of the shortcut to delete
   * @returns Promise resolving when deletion is complete
   */
  deleteShortcut(id: string): Promise<void>;
  
  /**
   * Execute a shortcut command
   * @param id ID of the shortcut to execute
   * @returns Promise resolving when execution is complete
   */
  executeShortcut(id: string): Promise<void>;
}
