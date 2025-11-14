/**
 * Quick link type
 */
export type QuickLinkType = 'url' | 'file' | 'command';

/**
 * Quick link interface
 */
export interface QuickLink {
  /** Unique identifier */
  id: string;
  
  /** Display label */
  label: string;
  
  /** Link type */
  type: QuickLinkType;
  
  /** Target (URL, file path, or command ID) */
  target: string;
  
  /** Optional icon */
  icon?: string;
  
  /** Optional description */
  description?: string;
}

/**
 * Quick Link Manager interface
 */
export interface IQuickLinkManager {
  /**
   * Get all quick links
   */
  getLinks(): Promise<QuickLink[]>;
  
  /**
   * Add a new quick link
   */
  addLink(link: QuickLink): Promise<void>;
  
  /**
   * Update a quick link
   */
  updateLink(id: string, updates: Partial<QuickLink>): Promise<void>;
  
  /**
   * Delete a quick link
   */
  deleteLink(id: string): Promise<void>;
  
  /**
   * Open a quick link
   */
  openLink(id: string): Promise<void>;
}
