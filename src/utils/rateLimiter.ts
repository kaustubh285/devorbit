/**
 * Rate limiter for API calls
 * Implements token bucket algorithm with request queuing
 */

interface RateLimitConfig {
  /** Maximum number of requests per window */
  maxRequests: number;
  /** Time window in milliseconds */
  windowMs: number;
  /** Maximum queue size (0 = no queue) */
  maxQueueSize?: number;
}

interface QueuedRequest<T> {
  execute: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (error: Error) => void;
  timestamp: number;
}

interface RateLimitInfo {
  /** Remaining requests in current window */
  remaining: number;
  /** Time until window resets (ms) */
  resetIn: number;
  /** Total requests allowed per window */
  limit: number;
}

/**
 * Rate limiter class using token bucket algorithm
 */
export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private queue: QueuedRequest<unknown>[] = [];
  private processing = false;

  constructor(private readonly config: RateLimitConfig) {
    this.tokens = config.maxRequests;
    this.lastRefill = Date.now();
  }

  /**
   * Execute a function with rate limiting
   * @param fn Function to execute
   * @returns Promise that resolves with the function result
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    // Refill tokens based on elapsed time
    this.refillTokens();

    // If we have tokens available, execute immediately
    if (this.tokens > 0) {
      this.tokens--;
      return await fn();
    }

    // No tokens available, queue the request if queue is enabled
    if (this.config.maxQueueSize === undefined || this.config.maxQueueSize === 0) {
      throw new Error('Rate limit exceeded. No queue available.');
    }

    if (this.queue.length >= this.config.maxQueueSize) {
      throw new Error(`Rate limit exceeded. Queue is full (${this.config.maxQueueSize} requests).`);
    }

    // Queue the request
    return new Promise<T>((resolve, reject) => {
      this.queue.push({
        execute: fn as () => Promise<unknown>,
        resolve: resolve as (value: unknown) => void,
        reject,
        timestamp: Date.now()
      });

      // Start processing queue if not already processing
      if (!this.processing) {
        this.processQueue();
      }
    });
  }

  /**
   * Get current rate limit information
   */
  getInfo(): RateLimitInfo {
    this.refillTokens();
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const resetIn = Math.max(0, this.config.windowMs - elapsed);

    return {
      remaining: Math.floor(this.tokens),
      resetIn,
      limit: this.config.maxRequests
    };
  }

  /**
   * Reset the rate limiter
   */
  reset(): void {
    this.tokens = this.config.maxRequests;
    this.lastRefill = Date.now();
    this.queue = [];
    this.processing = false;
  }

  /**
   * Refill tokens based on elapsed time
   */
  private refillTokens(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;

    // If a full window has passed, refill all tokens
    if (elapsed >= this.config.windowMs) {
      this.tokens = this.config.maxRequests;
      this.lastRefill = now;
    }
  }

  /**
   * Process queued requests
   */
  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    while (this.queue.length > 0) {
      this.refillTokens();

      // Wait if no tokens available
      if (this.tokens <= 0) {
        const info = this.getInfo();
        await this.sleep(Math.min(info.resetIn, 1000)); // Wait up to 1 second
        continue;
      }

      // Get next request from queue
      const request = this.queue.shift();
      if (!request) {
        break;
      }

      // Check if request has expired (older than 5 minutes)
      const age = Date.now() - request.timestamp;
      if (age > 5 * 60 * 1000) {
        request.reject(new Error('Request expired in queue'));
        continue;
      }

      // Execute request
      this.tokens--;
      try {
        const result = await request.execute();
        request.resolve(result);
      } catch (error) {
        request.reject(error instanceof Error ? error : new Error(String(error)));
      }
    }

    this.processing = false;
  }

  /**
   * Sleep for specified milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Rate limiter with support for API rate limit headers
 */
export class APIRateLimiter extends RateLimiter {
  private serverLimit?: number;
  private serverRemaining?: number;
  private serverReset?: number;

  /**
   * Update rate limit info from API response headers
   * @param headers Response headers from API
   */
  updateFromHeaders(headers: Record<string, string>): void {
    // Common header names for rate limiting
    const limitHeader = headers['x-ratelimit-limit'] || 
                       headers['x-rate-limit-limit'] ||
                       headers['ratelimit-limit'];
    const remainingHeader = headers['x-ratelimit-remaining'] || 
                           headers['x-rate-limit-remaining'] ||
                           headers['ratelimit-remaining'];
    const resetHeader = headers['x-ratelimit-reset'] || 
                       headers['x-rate-limit-reset'] ||
                       headers['ratelimit-reset'];

    if (limitHeader) {
      this.serverLimit = parseInt(limitHeader, 10);
    }
    if (remainingHeader) {
      this.serverRemaining = parseInt(remainingHeader, 10);
    }
    if (resetHeader) {
      // Reset header is usually a Unix timestamp
      this.serverReset = parseInt(resetHeader, 10) * 1000; // Convert to ms
    }
  }

  /**
   * Get rate limit info including server-side limits
   */
  getInfo(): RateLimitInfo & { serverInfo?: { remaining: number; resetAt: number } } {
    const clientInfo = super.getInfo();

    if (this.serverRemaining !== undefined && this.serverReset !== undefined) {
      return {
        ...clientInfo,
        serverInfo: {
          remaining: this.serverRemaining,
          resetAt: this.serverReset
        }
      };
    }

    return clientInfo;
  }

  /**
   * Check if we should wait based on server rate limits
   */
  shouldWaitForServer(): boolean {
    if (this.serverRemaining !== undefined && this.serverRemaining <= 0) {
      if (this.serverReset !== undefined && Date.now() < this.serverReset) {
        return true;
      }
    }
    return false;
  }

  /**
   * Get wait time based on server rate limits
   */
  getServerWaitTime(): number {
    if (this.serverReset !== undefined) {
      return Math.max(0, this.serverReset - Date.now());
    }
    return 0;
  }
}

/**
 * Create a rate limiter for Sentry API
 * Sentry has a rate limit of 100 requests per second per organization
 */
export function createSentryRateLimiter(): APIRateLimiter {
  return new APIRateLimiter({
    maxRequests: 50, // Conservative limit
    windowMs: 1000, // 1 second
    maxQueueSize: 10
  });
}

/**
 * Create a rate limiter for GitHub API
 * GitHub has a rate limit of 5000 requests per hour for authenticated users
 */
export function createGitHubRateLimiter(): APIRateLimiter {
  return new APIRateLimiter({
    maxRequests: 60, // Conservative limit (1 per minute)
    windowMs: 60 * 1000, // 1 minute
    maxQueueSize: 20
  });
}
