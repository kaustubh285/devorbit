import { 
  INotificationManager, 
  Notification, 
  NotificationPriority 
} from '../types/notification.types';
import { IStorageService } from '../services/StorageService';
import { IUIService } from '../services/UIService';
import { IConfigurationService } from '../services/ConfigurationService';
import { randomUUID } from 'crypto';

/**
 * Storage key for notification history in global state
 */
const NOTIFICATION_HISTORY_KEY = 'devhub.notificationHistory';

/**
 * Maximum number of notifications to keep in history
 */
const MAX_HISTORY_SIZE = 100;

/**
 * Notification Manager implementation
 * Handles notification display, prioritization, batching, and history
 */
export class NotificationManager implements INotificationManager {
  private mediumPriorityQueue: Notification[] = [];
  private lowPriorityQueue: Notification[] = [];
  private mediumBatchTimer?: NodeJS.Timeout;
  private lowBatchTimer?: NodeJS.Timeout;
  private isRunning = false;

  constructor(
    private readonly storageService: IStorageService,
    private readonly uiService: IUIService,
    private readonly configService: IConfigurationService
  ) {}

  async sendNotification(notification: Notification): Promise<void> {
    // Ensure notification has an ID
    if (!notification.id) {
      notification.id = randomUUID();
    }
    
    // Ensure timestamp is set
    if (!notification.timestamp) {
      notification.timestamp = new Date();
    }
    
    // Add to history
    await this.addToHistory(notification);
    
    // Handle based on priority
    const config = this.configService.getNotificationConfig();
    
    switch (notification.priority) {
      case 'high':
        if (config.highPriorityImmediate) {
          await this.displayNotification(notification);
        } else {
          // If immediate display is disabled, treat as medium priority
          this.mediumPriorityQueue.push(notification);
        }
        break;
        
      case 'medium':
        this.mediumPriorityQueue.push(notification);
        break;
        
      case 'low':
        this.lowPriorityQueue.push(notification);
        break;
    }
  }

  async getNotificationHistory(): Promise<Notification[]> {
    const data = await this.storageService.get<{ notifications: Notification[] }>(
      NOTIFICATION_HISTORY_KEY,
      'global'
    );
    
    // Convert date strings back to Date objects
    const notifications = data?.notifications || [];
    return notifications.map(notification => ({
      ...notification,
      timestamp: new Date(notification.timestamp)
    }));
  }

  async dismissNotification(id: string): Promise<void> {
    const history = await this.getNotificationHistory();
    const notification = history.find(n => n.id === id);
    
    if (notification) {
      notification.dismissed = true;
      await this.saveHistory(history);
    }
    
    // Remove from queues if present
    this.mediumPriorityQueue = this.mediumPriorityQueue.filter(n => n.id !== id);
    this.lowPriorityQueue = this.lowPriorityQueue.filter(n => n.id !== id);
  }

  async clearHistory(): Promise<void> {
    await this.storageService.set(
      NOTIFICATION_HISTORY_KEY,
      { notifications: [] },
      'global'
    );
  }

  start(): void {
    if (this.isRunning) {
      return;
    }
    
    this.isRunning = true;
    this.startBatchTimers();
  }

  stop(): void {
    this.isRunning = false;
    this.stopBatchTimers();
  }

  /**
   * Start batch timers for medium and low priority notifications
   */
  private startBatchTimers(): void {
    const config = this.configService.getNotificationConfig();
    
    // Medium priority batch timer (default 15 minutes)
    this.mediumBatchTimer = setInterval(
      () => this.processMediumPriorityBatch(),
      config.batchInterval * 60 * 1000
    );
    
    // Low priority batch timer (60 minutes)
    this.lowBatchTimer = setInterval(
      () => this.processLowPriorityBatch(),
      60 * 60 * 1000
    );
  }

  /**
   * Stop batch timers
   */
  private stopBatchTimers(): void {
    if (this.mediumBatchTimer) {
      clearInterval(this.mediumBatchTimer);
      this.mediumBatchTimer = undefined;
    }
    
    if (this.lowBatchTimer) {
      clearInterval(this.lowBatchTimer);
      this.lowBatchTimer = undefined;
    }
  }

  /**
   * Process batched medium priority notifications
   */
  private async processMediumPriorityBatch(): Promise<void> {
    if (this.mediumPriorityQueue.length === 0) {
      return;
    }
    
    const notifications = [...this.mediumPriorityQueue];
    this.mediumPriorityQueue = [];
    
    // Display batch summary
    if (notifications.length === 1) {
      await this.displayNotification(notifications[0]);
    } else {
      await this.displayBatchSummary(notifications, 'medium');
    }
  }

  /**
   * Process batched low priority notifications
   */
  private async processLowPriorityBatch(): Promise<void> {
    if (this.lowPriorityQueue.length === 0) {
      return;
    }
    
    const notifications = [...this.lowPriorityQueue];
    this.lowPriorityQueue = [];
    
    // Display batch summary
    if (notifications.length === 1) {
      await this.displayNotification(notifications[0]);
    } else {
      await this.displayBatchSummary(notifications, 'low');
    }
  }

  /**
   * Display a single notification
   */
  private async displayNotification(notification: Notification): Promise<void> {
    const message = `${notification.title}: ${notification.message}`;
    const actions: string[] = [];
    
    // Add action labels
    if (notification.actions) {
      actions.push(...notification.actions.map(a => a.label));
    }
    
    // Add "View" action if link is present
    if (notification.link) {
      actions.push('View');
    }
    
    // Show notification based on priority
    const notificationType = notification.priority === 'high' ? 'warning' : 'info';
    const result = await this.uiService.showNotification(message, notificationType, ...actions);
    
    // Handle action selection
    if (result) {
      await this.handleNotificationAction(notification, result);
    }
  }

  /**
   * Display a batch summary notification
   */
  private async displayBatchSummary(
    notifications: Notification[], 
    priority: NotificationPriority
  ): Promise<void> {
    const count = notifications.length;
    const sources = [...new Set(notifications.map(n => n.source))];
    const sourceText = sources.join(', ');
    
    const message = `You have ${count} ${priority} priority notifications from ${sourceText}`;
    const result = await this.uiService.showNotification(message, 'info', 'View All');
    
    if (result === 'View All') {
      // This will be handled by the tree view - just show a message for now
      await this.uiService.showNotification(
        'Open the Notifications panel to view all notifications',
        'info'
      );
    }
  }

  /**
   * Handle notification action selection
   */
  private async handleNotificationAction(
    notification: Notification, 
    actionLabel: string
  ): Promise<void> {
    // Handle "View" action for links
    if (actionLabel === 'View' && notification.link) {
      const vscode = await import('vscode');
      await vscode.env.openExternal(vscode.Uri.parse(notification.link));
      return;
    }
    
    // Handle custom actions
    const action = notification.actions?.find(a => a.label === actionLabel);
    if (action) {
      const vscode = await import('vscode');
      await vscode.commands.executeCommand(action.command, ...(action.args || []));
    }
  }

  /**
   * Add notification to history
   */
  private async addToHistory(notification: Notification): Promise<void> {
    const history = await this.getNotificationHistory();
    
    // Add new notification at the beginning
    history.unshift(notification);
    
    // Limit history size
    if (history.length > MAX_HISTORY_SIZE) {
      history.splice(MAX_HISTORY_SIZE);
    }
    
    await this.saveHistory(history);
  }

  /**
   * Save notification history to storage
   */
  private async saveHistory(notifications: Notification[]): Promise<void> {
    await this.storageService.set(
      NOTIFICATION_HISTORY_KEY,
      { notifications },
      'global'
    );
  }
}
