/**
 * Focus session state
 */
export type FocusSessionState = 'idle' | 'active' | 'paused' | 'break';

/**
 * Focus session type
 */
export type FocusSessionType = 'work' | 'shortBreak' | 'longBreak';

/**
 * Focus session interface
 */
export interface FocusSession {
  /** Session type */
  type: FocusSessionType;
  
  /** Duration in minutes */
  duration: number;
  
  /** Remaining time in seconds */
  remainingTime: number;
  
  /** Session state */
  state: FocusSessionState;
  
  /** Start timestamp */
  startedAt?: Date;
  
  /** End timestamp */
  endedAt?: Date;
}

/**
 * Focus statistics interface
 */
export interface FocusStats {
  /** Total completed work sessions */
  completedSessions: number;
  
  /** Total focus time in minutes */
  totalFocusTime: number;
  
  /** Sessions completed today */
  sessionsToday: number;
  
  /** Focus time today in minutes */
  focusTimeToday: number;
  
  /** Last session date */
  lastSessionDate?: Date;
  
  /** Current streak (consecutive days) */
  currentStreak: number;
}

/**
 * Focus Manager interface
 */
export interface IFocusManager {
  /**
   * Get current session
   */
  getCurrentSession(): FocusSession | null;
  
  /**
   * Start a focus session
   * @param type Session type
   * @param duration Duration in minutes
   */
  startSession(type: FocusSessionType, duration?: number): void;
  
  /**
   * Pause the current session
   */
  pauseSession(): void;
  
  /**
   * Resume the current session
   */
  resumeSession(): void;
  
  /**
   * Stop the current session
   */
  stopSession(): void;
  
  /**
   * Get focus statistics
   */
  getStats(): Promise<FocusStats>;
  
  /**
   * Reset statistics
   */
  resetStats(): Promise<void>;
}
