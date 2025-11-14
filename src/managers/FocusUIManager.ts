import * as vscode from 'vscode';
import { FocusManager } from './FocusManager';
import { FocusSession, FocusSessionType } from '../types/focus.types';

/**
 * Focus UI Manager
 * Manages the UI for focus mode including status bar and notifications
 */
export class FocusUIManager {
  private statusBarItem: vscode.StatusBarItem;

  constructor(
    private readonly focusManager: FocusManager,
    private readonly context: vscode.ExtensionContext
  ) {
    // Create status bar item
    this.statusBarItem = vscode.window.createStatusBarItem(
      'devhub.focus',
      vscode.StatusBarAlignment.Right,
      200
    );
    this.statusBarItem.command = 'devProductivityHub.toggleFocus';
    this.context.subscriptions.push(this.statusBarItem);

    // Listen to session updates
    this.focusManager.setOnSessionUpdate((session) => {
      this.updateStatusBar(session);
    });

    // Listen to session completion
    this.focusManager.setOnSessionComplete((session) => {
      this.handleSessionComplete(session);
    });

    this.updateStatusBar(null);
    this.statusBarItem.show();
  }

  /**
   * Update the status bar
   */
  private updateStatusBar(session: FocusSession | null): void {
    if (!session || session.state === 'idle') {
      this.statusBarItem.text = '$(watch) Focus';
      this.statusBarItem.tooltip = 'Click to start a focus session';
      return;
    }

    const minutes = Math.floor(session.remainingTime / 60);
    const seconds = session.remainingTime % 60;
    const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    const icon = session.state === 'paused' ? '$(debug-pause)' : '$(watch)';
    this.statusBarItem.text = `${icon} ${timeStr}`;
    this.statusBarItem.tooltip = `${session.type} session ${session.state}\nClick to ${session.state === 'paused' ? 'resume' : 'pause'}`;
  }

  /**
   * Handle session completion
   */
  private async handleSessionComplete(session: FocusSession): void {
    const stats = await this.focusManager.getStats();

    const message = session.type === 'work'
      ? `Focus session complete! 🎉\n\nCompleted today: ${stats.sessionsToday}\nTotal time: ${stats.focusTimeToday}min`
      : `Break complete! Time to focus again.`;

    const actions = session.type === 'work'
      ? ['Start Break', 'Start Another', 'Done']
      : ['Start Focus', 'Done'];

    const action = await vscode.window.showInformationMessage(message, ...actions);

    if (action === 'Start Break') {
      this.focusManager.startSession('shortBreak');
    } else if (action === 'Start Another' || action === 'Start Focus') {
      this.focusManager.startSession('work');
    }
  }

  /**
   * Show focus session picker
   */
  async showSessionPicker(): Promise<void> {
    const session = this.focusManager.getCurrentSession();

    if (session && session.state !== 'idle') {
      // Session is active, show pause/stop options
      const action = await vscode.window.showQuickPick([
        { label: session.state === 'paused' ? '$(play) Resume' : '$(debug-pause) Pause', value: 'toggle' },
        { label: '$(debug-stop) Stop Session', value: 'stop' },
        { label: '$(graph) View Stats', value: 'stats' }
      ], { placeHolder: 'Focus Session Active' });

      if (!action) {
        return;
      }

      switch (action.value) {
        case 'toggle':
          if (session.state === 'paused') {
            this.focusManager.resumeSession();
          } else {
            this.focusManager.pauseSession();
          }
          break;
        case 'stop':
          this.focusManager.stopSession();
          break;
        case 'stats':
          await this.showStats();
          break;
      }
    } else {
      // No active session, show start options
      const action = await vscode.window.showQuickPick([
        { label: '$(watch) Start Focus (25min)', value: 'work', duration: 25 },
        { label: '$(coffee) Short Break (5min)', value: 'shortBreak', duration: 5 },
        { label: '$(coffee) Long Break (15min)', value: 'longBreak', duration: 15 },
        { label: '$(gear) Custom Duration', value: 'custom' },
        { label: '$(graph) View Stats', value: 'stats' }
      ], { placeHolder: 'Start a Focus Session' });

      if (!action) {
        return;
      }

      if (action.value === 'stats') {
        await this.showStats();
      } else if (action.value === 'custom') {
        const duration = await vscode.window.showInputBox({
          prompt: 'Enter duration in minutes',
          placeHolder: '25',
          validateInput: (value) => {
            const num = parseInt(value);
            if (isNaN(num) || num <= 0 || num > 120) {
              return 'Please enter a number between 1 and 120';
            }
            return null;
          }
        });

        if (duration) {
          this.focusManager.startSession('work', parseInt(duration));
        }
      } else {
        this.focusManager.startSession(action.value as FocusSessionType, action.duration);
      }
    }
  }

  /**
   * Show focus statistics
   */
  private async showStats(): Promise<void> {
    const stats = await this.focusManager.getStats();

    const message = `Focus Statistics\n\n` +
      `Today: ${stats.sessionsToday} sessions (${stats.focusTimeToday}min)\n` +
      `Total: ${stats.completedSessions} sessions (${stats.totalFocusTime}min)\n` +
      `Current Streak: ${stats.currentStreak} days`;

    vscode.window.showInformationMessage(message, 'Reset Stats').then(action => {
      if (action === 'Reset Stats') {
        this.focusManager.resetStats();
        vscode.window.showInformationMessage('Statistics reset');
      }
    });
  }

  dispose(): void {
    this.statusBarItem.dispose();
    this.focusManager.dispose();
  }
}
