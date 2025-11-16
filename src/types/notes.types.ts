/**
 * Type definitions for the Notes feature
 */

/**
 * Represents the content of the notes scratchpad
 */
export interface NotesContent {
  /** The text content of the notes */
  text: string;
  /** Timestamp of last modification */
  lastModified: number;
  /** Number of characters in the notes */
  characterCount: number;
  /** Number of lines in the notes */
  lineCount: number;
}

/**
 * Configuration options for the Notes feature
 */
export interface NotesConfiguration {
  /** Whether the Notes feature is enabled */
  enabled: boolean;
  /** Auto-save delay in milliseconds */
  autoSaveDelay: number;
  /** Font size for the notes editor */
  fontSize: number;
  /** Whether to show line numbers */
  showLineNumbers: boolean;
}

/**
 * Message types for webview communication
 */
export enum NotesMessageType {
  UPDATE_CONTENT = 'updateContent',
  REQUEST_CONTENT = 'requestContent',
  CLEAR_CONTENT = 'clearContent',
  CONTENT_UPDATED = 'contentUpdated',
}

/**
 * Message structure for webview communication
 */
export interface NotesMessage {
  type: NotesMessageType;
  content?: NotesContent;
  text?: string;
}
