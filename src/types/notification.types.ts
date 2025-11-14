/**
 * Priority levels for notifications
 */
export type NotificationPriority = 'low' | 'medium' | 'high';

/**
 * Source of the notification
 */
export type NotificationSource = 'sentry' | 'github' | 'focus' | 'system';

/**
 * Action that can be performed from a notification
 */
export interface NotificationAction {
  /** Label displayed on the action button */
  label: string;
  
  /** VS Code command to execute */
  command: string;
  
  /** Optional arguments for the command */
  args?: any[];
}

/**
 * Notification interface
 * Represents a single notification in the system
 */
export interface Notification {
  /** Unique identifier for the notification */
  id: string;
  
  /** Title of the notification */
  title: string;
  
  /** Detailed message content */
  message: string;
  
  /** Priority level determining display behavior */
  priority: NotificationPriority;
  
  /** Source system that generated the notification */
  source: NotificationSource;
  
  /** Timestamp when the notification was created */
  timestamp: Date;
  
  /** Optional action buttons */
  actions?: NotificationAction[];
  
  /** Optional link to external resource */
  link?: string;
  
  /** Whether the notification has been dismissed */
  dismissed?: boolean;
}

/**
 * Interface for Notification Manager
 * Manages notification display, prioritization, and history
 */
export interface INotificationManager {
  /**
   * Send a notification to be displayed
   * @param notification Notification to send
   * @returns Promise resolving when notification is queued
   */
  sendNotification(notification: Notification): Promise<void>;
  
  /**
   * Get notification history
   * @returns Promise resolving to array of notifications
   */
  getNotificationHistory(): Promise<Notification[]>;
  
  /**
   * Dismiss a notification
   * @param id ID of the notification to dismiss
   * @returns Promise resolving when notification is dismissed
   */
  dismissNotification(id: string): Promise<void>;
  
  /**
   * Clear all notification history
   * @returns Promise resolving when history is cleared
   */
  clearHistory(): Promise<void>;
  
  /**
   * Start the notification manager (begins processing batched notifications)
   */
  start(): void;
  
  /**
   * Stop the notification manager (stops processing batched notifications)
   */
  stop(): void;
}
