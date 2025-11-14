import * as vscode from 'vscode';
import {
  IFocusManager,
  FocusSession,
  FocusStats,
  FocusSessionType,
  FocusSessionState
} from '../types/focus.types';
import { IStorageService } from '../services/StorageService';

/**
 * Storage key for focus statistics
 */
const FOCUS_STATS_KEY = 'devhub.focus.stats';

/**
 * Default session durations (in minutes)
 */
const DEFAULT_DURATIONS = {
  work: 25,
  shortBreak: 5,
  longBreak: 15
};

/**
 * Focus Manager implementation
 * Manages Pomodoro-style focus sessions with timer and statistics
 */
export class FocusManager implements IFocusManager {
  private currentSession: FocusSession | null = null;
  private timer: NodeJS.Timeout | null = null;
  private onSessionUpdate?: (session: FocusSession | null) => void;
  private onSessionComplete?: (session: FocusSession) => void;

  constructor(private readonly storageService: IStorageService) {}

  /**
   * Set callback for session updates
   */
  setOnSessionUpdate(callback: (session: FocusSession | null) => void): void {
    this.onSessionUpdate = callback;
  }

  /**
   * Set callback for session completion
   */
  setOnSessionComplete(callback: (session: FocusSession) => void): void {
    this.onSessionComplete = callback;
  }

  getCurrentSession(): FocusSession | null {
    return this.currentSession;
  }

  startSession(type: FocusSessionType, duration?: number): void {
    // Stop any existing session
    if (this.currentSession) {
      this.stopSession();
    }

    // Create new session
    const sessionDuration = duration || DEFAULT_DURATIONS[type];
    this.currentSession = {
      type,
      duration: sessionDuration,
      remainingTime: sessionDuration * 60, // Convert to seconds
      state: 'active',
      startedAt: new Date()
    };

    // Start the timer
    this.startTimer();

    // Notify listeners
    this.notifySessionUpdate();

    console.log(`Started ${type} session for ${sessionDuration} minutes`);
  }

  pauseSession(): void {
    if (!this.currentSession || this.currentSession.state !== 'active') {
      return;
    }

    this.currentSession.state = 'paused';
    this.stopTimer();
    this.notifySessionUpdate();

    console.log('Session paused');
  }

  resumeSession(): void {
    if (!this.currentSession || this.currentSession.state !== 'paused') {
      return;
    }

    this.currentSession.state = 'active';
    this.startTimer();
    this.notifySessionUpdate();

    console.log('Session resumed');
  }

  stopSession(): void {
    if (!this.currentSession) {
      return;
    }

    this.stopTimer();
    this.currentSession.state = 'idle';
    this.currentSession.endedAt = new Date();
    this.currentSession = null;
    this.notifySessionUpdate();

    console.log('Session stopped');
  }

  async getStats(): Promise<FocusStats> {
    const stats = await this.storageService.get<FocusStats>(
      FOCUS_STATS_KEY,
      'global'
    );

    return stats || {
      completedSessions: 0,
      totalFocusTime: 0,
      sessionsToday: 0,
      focusTimeToday: 0,
      currentStreak: 0
    };
  }

  async resetStats(): Promise<void> {
    await this.storageService.set(
      FOCUS_STATS_KEY,
      {
        completedSessions: 0,
        totalFocusTime: 0,
        sessionsToday: 0,
        focusTimeToday: 0,
        currentStreak: 0
      },
      'global'
    );
  }

  /**
   * Start the countdown timer
   */
  private startTimer(): void {
    this.stopTimer(); // Clear any existing timer

    this.timer = setInterval(() => {
      if (!this.currentSession || this.currentSession.state !== 'active') {
        return;
      }

      this.currentSession.remainingTime--;

      // Check if session is complete
      if (this.currentSession.remainingTime <= 0) {
        this.handleSessionComplete();
      } else {
        this.notifySessionUpdate();
      }
    }, 1000); // Update every second
  }

  /**
   * Stop the countdown timer
   */
  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /**
   * Handle session completion
   */
  private async handleSessionComplete(): void {
    if (!this.currentSession) {
      return;
    }

    this.stopTimer();
    this.currentSession.state = 'idle';
    this.currentSession.endedAt = new Date();
    this.currentSession.remainingTime = 0;

    // Update statistics if it was a work session
    if (this.currentSession.type === 'work') {
      await this.updateStats(this.currentSession.duration);
    }

    // Notify completion
    if (this.onSessionComplete) {
      this.onSessionComplete(this.currentSession);
    }

    const completedSession = this.currentSession;
    this.currentSession = null;
    this.notifySessionUpdate();

    console.log(`Session completed: ${completedSession.type}`);
  }

  /**
   * Update focus statistics
   */
  private async updateStats(sessionDuration: number): Promise<void> {
    const stats = await this.getStats();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Check if last session was today
    const lastSessionDate = stats.lastSessionDate ? new Date(stats.lastSessionDate) : null;
    const lastSessionToday = lastSessionDate &&
      lastSessionDate.getFullYear() === today.getFullYear() &&
      lastSessionDate.getMonth() === today.getMonth() &&
      lastSessionDate.getDate() === today.getDate();

    // Update stats
    stats.completedSessions++;
    stats.totalFocusTime += sessionDuration;

    if (lastSessionToday) {
      stats.sessionsToday++;
      stats.focusTimeToday += sessionDuration;
    } else {
      // New day
      stats.sessionsToday = 1;
      stats.focusTimeToday = sessionDuration;

      // Update streak
      if (lastSessionDate) {
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const lastSessionYesterday =
          lastSessionDate.getFullYear() === yesterday.getFullYear() &&
          lastSessionDate.getMonth() === yesterday.getMonth() &&
          lastSessionDate.getDate() === yesterday.getDate();

        if (lastSessionYesterday) {
          stats.currentStreak++;
        } else {
          stats.currentStreak = 1;
        }
      } else {
        stats.currentStreak = 1;
      }
    }

    stats.lastSessionDate = now;

    await this.storageService.set(FOCUS_STATS_KEY, stats, 'global');
  }

  /**
   * Notify listeners of session update
   */
  private notifySessionUpdate(): void {
    if (this.onSessionUpdate) {
      this.onSessionUpdate(this.currentSession);
    }
  }

  /**
   * Dispose resources
   */
  dispose(): void {
    this.stopTimer();
  }
}
