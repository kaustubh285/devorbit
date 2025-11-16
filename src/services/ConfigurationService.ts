import * as vscode from 'vscode';

/**
 * Configuration for Todo feature
 */
export interface TodoConfig {
  enabled: boolean;
}

/**
 * Configuration for Notes feature
 */
export interface NotesConfig {
  enabled: boolean;
  autoSaveDelay: number;
  fontSize: number;
}

/**
 * Configuration for Snippet Bar feature
 */
export interface SnippetBarConfig {
  enabled: boolean;
  position: 'top' | 'bottom';
}

/**
 * Configuration for Focus Mode feature
 */
export interface FocusModeConfig {
  enabled: boolean;
  defaultDuration: number;
}

/**
 * Configuration for Context Switcher feature
 */
export interface ContextSwitcherConfig {
  enabled: boolean;
  autoDetect: boolean;
}

/**
 * Configuration for Sentry MCP Agent
 */
export interface SentryConfig {
  enabled: boolean;
  apiToken: string;
  organization: string;
  projects: string[];
  updateInterval: number;
  errorThreshold: number;
}

/**
 * Configuration for GitHub MCP Agent
 */
export interface GitHubConfig {
  enabled: boolean;
  token: string;
  repositories: string[];
  updateInterval: number;
  filterByUser: boolean;
  eventTypes: string[];
}

/**
 * Configuration for Notification Manager
 */
export interface NotificationConfig {
  highPriorityImmediate: boolean;
  batchInterval: number;
  lowPriorityBatchInterval: number;
}

/**
 * Configuration for AI features
 */
export interface AIConfig {
  enabled: boolean;
}

/**
 * Configuration for MCP features
 */
export interface MCPConfig {
  enabled: boolean;
  updateInterval: number;
}

/**
 * Complete extension configuration
 */
export interface ExtensionConfig {
  todo: TodoConfig;
  notes: NotesConfig;
  snippetBar: SnippetBarConfig;
  focusMode: FocusModeConfig;
  contextSwitcher: ContextSwitcherConfig;
  sentry: SentryConfig;
  github: GitHubConfig;
  notifications: NotificationConfig;
  ai: AIConfig;
  mcp: MCPConfig;
}

/**
 * Configuration validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Interface for the Configuration Service
 */
export interface IConfigurationService {
  /**
   * Get the complete extension configuration
   */
  getConfig(): Promise<ExtensionConfig>;

  /**
   * Get configuration for a specific feature
   */
  getTodoConfig(): TodoConfig;
  getNotesConfig(): NotesConfig;
  getSnippetBarConfig(): SnippetBarConfig;
  getFocusModeConfig(): FocusModeConfig;
  getContextSwitcherConfig(): ContextSwitcherConfig;
  getSentryConfig(): Promise<SentryConfig>;
  getGitHubConfig(): Promise<GitHubConfig>;
  getNotificationConfig(): NotificationConfig;
  getAIConfig(): AIConfig;
  getMCPConfig(): MCPConfig;

  /**
   * Migrate tokens from settings to SecretStorage
   */
  migrateTokensToSecretStorage(): Promise<void>;

  /**
   * Set Sentry API token in SecretStorage
   */
  setSentryToken(token: string): Promise<void>;

  /**
   * Set GitHub token in SecretStorage
   */
  setGitHubToken(token: string): Promise<void>;

  /**
   * Clear Sentry API token from SecretStorage
   */
  clearSentryToken(): Promise<void>;

  /**
   * Clear GitHub token from SecretStorage
   */
  clearGitHubToken(): Promise<void>;

  /**
   * Validate configuration for required settings
   */
  validateConfig(): Promise<ValidationResult>;

  /**
   * Register a listener for configuration changes
   * @param callback Function to call when configuration changes
   * @returns Disposable to unregister the listener
   */
  onConfigChange(callback: (config: ExtensionConfig) => void): vscode.Disposable;
}

/**
 * Implementation of the Configuration Service
 * Reads and validates extension settings from VS Code configuration API
 */
export class ConfigurationService implements IConfigurationService {
  private static readonly configSection = 'devProductivityHub';
  private static readonly secretKeys = {
    sentryToken: 'devProductivityHub.sentry.apiToken',
    githubToken: 'devProductivityHub.github.token'
  };

  constructor(private readonly context: vscode.ExtensionContext) {}

  /**
   * Get a configuration value with a default fallback
   */
  private getConfigValue<T>(key: string, defaultValue: T): T {
    const config = vscode.workspace.getConfiguration(ConfigurationService.configSection);
    return config.get<T>(key, defaultValue);
  }

  /**
   * Get a secret value from SecretStorage
   */
  private async getSecret(key: string): Promise<string> {
    const value = await this.context.secrets.get(key);
    return value || '';
  }

  /**
   * Store a secret value in SecretStorage
   */
  private async setSecret(key: string, value: string): Promise<void> {
    if (value && value.trim() !== '') {
      await this.context.secrets.store(key, value);
    } else {
      await this.context.secrets.delete(key);
    }
  }

  /**
   * Migrate tokens from settings to SecretStorage
   * This should be called once during extension activation
   */
  async migrateTokensToSecretStorage(): Promise<void> {
    const config = vscode.workspace.getConfiguration(ConfigurationService.configSection);
    
    // Migrate Sentry token
    const sentryToken = config.get<string>('sentry.apiToken', '');
    if (sentryToken && sentryToken.trim() !== '') {
      await this.setSecret(ConfigurationService.secretKeys.sentryToken, sentryToken);
      // Clear from settings
      await config.update('sentry.apiToken', undefined, vscode.ConfigurationTarget.Global);
      await config.update('sentry.apiToken', undefined, vscode.ConfigurationTarget.Workspace);
      console.log('Migrated Sentry token to SecretStorage');
    }

    // Migrate GitHub token
    const githubToken = config.get<string>('github.token', '');
    if (githubToken && githubToken.trim() !== '') {
      await this.setSecret(ConfigurationService.secretKeys.githubToken, githubToken);
      // Clear from settings
      await config.update('github.token', undefined, vscode.ConfigurationTarget.Global);
      await config.update('github.token', undefined, vscode.ConfigurationTarget.Workspace);
      console.log('Migrated GitHub token to SecretStorage');
    }
  }

  /**
   * Set Sentry API token in SecretStorage
   */
  async setSentryToken(token: string): Promise<void> {
    await this.setSecret(ConfigurationService.secretKeys.sentryToken, token);
  }

  /**
   * Set GitHub token in SecretStorage
   */
  async setGitHubToken(token: string): Promise<void> {
    await this.setSecret(ConfigurationService.secretKeys.githubToken, token);
  }

  /**
   * Clear Sentry API token from SecretStorage
   */
  async clearSentryToken(): Promise<void> {
    await this.context.secrets.delete(ConfigurationService.secretKeys.sentryToken);
  }

  /**
   * Clear GitHub token from SecretStorage
   */
  async clearGitHubToken(): Promise<void> {
    await this.context.secrets.delete(ConfigurationService.secretKeys.githubToken);
  }

  async getConfig(): Promise<ExtensionConfig> {
    const [sentry, github] = await Promise.all([
      this.getSentryConfig(),
      this.getGitHubConfig()
    ]);

    return {
      todo: this.getTodoConfig(),
      notes: this.getNotesConfig(),
      snippetBar: this.getSnippetBarConfig(),
      focusMode: this.getFocusModeConfig(),
      contextSwitcher: this.getContextSwitcherConfig(),
      sentry,
      github,
      notifications: this.getNotificationConfig(),
      ai: this.getAIConfig(),
      mcp: this.getMCPConfig()
    };
  }

  getTodoConfig(): TodoConfig {
    return {
      enabled: this.getConfigValue('todo.enabled', true)
    };
  }

  getNotesConfig(): NotesConfig {
    return {
      enabled: this.getConfigValue('notes.enabled', true),
      autoSaveDelay: this.getConfigValue('notes.autoSaveDelay', 500),
      fontSize: this.getConfigValue('notes.fontSize', 13)
    };
  }

  getSnippetBarConfig(): SnippetBarConfig {
    return {
      enabled: this.getConfigValue('snippetBar.enabled', true),
      position: this.getConfigValue<'top' | 'bottom'>('snippetBar.position', 'top')
    };
  }

  getFocusModeConfig(): FocusModeConfig {
    return {
      enabled: this.getConfigValue('focusMode.enabled', true),
      defaultDuration: this.getConfigValue('focusMode.defaultDuration', 25)
    };
  }

  getContextSwitcherConfig(): ContextSwitcherConfig {
    return {
      enabled: this.getConfigValue('contextSwitcher.enabled', true),
      autoDetect: this.getConfigValue('contextSwitcher.autoDetect', true)
    };
  }

  async getSentryConfig(): Promise<SentryConfig> {
    const apiToken = await this.getSecret(ConfigurationService.secretKeys.sentryToken);
    return {
      enabled: this.getConfigValue('sentry.enabled', false),
      apiToken,
      organization: this.getConfigValue('sentry.organization', ''),
      projects: this.getConfigValue('sentry.projects', []),
      updateInterval: this.getConfigValue('sentry.updateInterval', 60),
      errorThreshold: this.getConfigValue('sentry.errorThreshold', 5)
    };
  }

  async getGitHubConfig(): Promise<GitHubConfig> {
    const token = await this.getSecret(ConfigurationService.secretKeys.githubToken);
    return {
      enabled: this.getConfigValue('github.enabled', false),
      token,
      repositories: this.getConfigValue('github.repositories', []),
      updateInterval: this.getConfigValue('github.updateInterval', 30),
      filterByUser: this.getConfigValue('github.filterByUser', true),
      eventTypes: this.getConfigValue('github.eventTypes', ['pull_request', 'issue', 'mention', 'review'])
    };
  }

  getNotificationConfig(): NotificationConfig {
    return {
      highPriorityImmediate: this.getConfigValue('notifications.highPriorityImmediate', true),
      batchInterval: this.getConfigValue('notifications.batchInterval', 15),
      lowPriorityBatchInterval: this.getConfigValue('notifications.lowPriorityBatchInterval', 60)
    };
  }

  getAIConfig(): AIConfig {
    return {
      enabled: this.getConfigValue('ai.enabled', true)
    };
  }

  getMCPConfig(): MCPConfig {
    return {
      enabled: this.getConfigValue('mcp.enabled', true),
      updateInterval: this.getConfigValue('mcp.updateInterval', 15)
    };
  }

  async validateConfig(): Promise<ValidationResult> {
    const errors: string[] = [];
    const config = await this.getConfig();

    // Validate Sentry configuration
    if (config.sentry.enabled) {
      if (!config.sentry.apiToken || config.sentry.apiToken.trim() === '') {
        errors.push('Sentry API token is required when Sentry monitoring is enabled');
      }
      if (!config.sentry.organization || config.sentry.organization.trim() === '') {
        errors.push('Sentry organization is required when Sentry monitoring is enabled');
      }
      if (config.sentry.projects.length === 0) {
        errors.push('At least one Sentry project must be specified when Sentry monitoring is enabled');
      }
      if (config.sentry.updateInterval < 5 || config.sentry.updateInterval > 1440) {
        errors.push('Sentry update interval must be between 5 and 1440 minutes');
      }
      if (config.sentry.errorThreshold < 1) {
        errors.push('Sentry error threshold must be at least 1');
      }
    }

    // Validate GitHub configuration
    if (config.github.enabled) {
      if (!config.github.token || config.github.token.trim() === '') {
        errors.push('GitHub token is required when GitHub monitoring is enabled');
      }
      if (config.github.repositories.length === 0) {
        errors.push('At least one GitHub repository must be specified when GitHub monitoring is enabled');
      }
      // Validate repository format (owner/repo)
      const invalidRepos = config.github.repositories.filter(repo => !repo.match(/^[\w-]+\/[\w-]+$/));
      if (invalidRepos.length > 0) {
        errors.push(`Invalid GitHub repository format: ${invalidRepos.join(', ')}. Use 'owner/repo' format`);
      }
      if (config.github.updateInterval < 5 || config.github.updateInterval > 1440) {
        errors.push('GitHub update interval must be between 5 and 1440 minutes');
      }
      if (config.github.eventTypes.length === 0) {
        errors.push('At least one GitHub event type must be selected');
      }
    }

    // Validate Focus Mode configuration
    if (config.focusMode.enabled) {
      if (config.focusMode.defaultDuration < 1 || config.focusMode.defaultDuration > 120) {
        errors.push('Focus mode default duration must be between 1 and 120 minutes');
      }
    }

    // Validate Notification configuration
    if (config.notifications.batchInterval < 1 || config.notifications.batchInterval > 120) {
      errors.push('Notification batch interval must be between 1 and 120 minutes');
    }
    if (config.notifications.lowPriorityBatchInterval < 15 || config.notifications.lowPriorityBatchInterval > 1440) {
      errors.push('Low priority notification batch interval must be between 15 and 1440 minutes');
    }
    if (config.notifications.lowPriorityBatchInterval < config.notifications.batchInterval) {
      errors.push('Low priority batch interval must be greater than or equal to medium priority batch interval');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  onConfigChange(callback: (config: ExtensionConfig) => void): vscode.Disposable {
    return vscode.workspace.onDidChangeConfiguration(async (event) => {
      if (event.affectsConfiguration(ConfigurationService.configSection)) {
        const config = await this.getConfig();
        callback(config);
      }
    });
  }

  /**
   * Show validation errors to the user with actionable messages
   * @param errors Array of validation error messages
   */
  async showValidationErrors(errors: string[]): Promise<void> {
    if (errors.length === 0) {
      return;
    }

    const errorMessage = errors.length === 1
      ? errors[0]
      : `Configuration has ${errors.length} error(s):\n${errors.map((e, i) => `${i + 1}. ${e}`).join('\n')}`;

    const action = await vscode.window.showErrorMessage(
      errorMessage,
      'Open Settings',
      'Dismiss'
    );

    if (action === 'Open Settings') {
      await vscode.commands.executeCommand('workbench.action.openSettings', ConfigurationService.configSection);
    }
  }

  /**
   * Show validation error for a specific feature with quick link to its settings
   * @param feature Feature name
   * @param errors Array of validation error messages
   */
  async showFeatureValidationError(feature: keyof ExtensionConfig, errors: string[]): Promise<void> {
    if (errors.length === 0) {
      return;
    }

    const featureNames: Record<keyof ExtensionConfig, string> = {
      todo: 'Todo',
      notes: 'Notes',
      snippetBar: 'Snippet Bar',
      focusMode: 'Focus Mode',
      contextSwitcher: 'Context Switcher',
      sentry: 'Sentry',
      github: 'GitHub',
      notifications: 'Notifications',
      ai: 'AI Features',
      mcp: 'MCP Agents'
    };

    const featureName = featureNames[feature];
    const errorMessage = errors.length === 1
      ? `${featureName}: ${errors[0]}`
      : `${featureName} has ${errors.length} error(s):\n${errors.map((e, i) => `${i + 1}. ${e}`).join('\n')}`;

    const action = await vscode.window.showErrorMessage(
      errorMessage,
      'Open Settings',
      'Disable Feature',
      'Dismiss'
    );

    if (action === 'Open Settings') {
      await vscode.commands.executeCommand('workbench.action.openSettings', `${ConfigurationService.configSection}.${feature}`);
    } else if (action === 'Disable Feature') {
      const config = vscode.workspace.getConfiguration(ConfigurationService.configSection);
      await config.update(`${feature}.enabled`, false, vscode.ConfigurationTarget.Global);
      vscode.window.showInformationMessage(`${featureName} disabled`);
    }
  }

  /**
   * Get a quick settings command for a specific feature
   * @param feature Feature name
   * @returns Command ID to open settings for that feature
   */
  getSettingsCommand(feature: keyof ExtensionConfig): string {
    const commandMap: Record<keyof ExtensionConfig, string> = {
      todo: 'devProductivityHub.openTodoSettings',
      notes: 'devProductivityHub.openNotesSettings',
      snippetBar: 'devProductivityHub.openSnippetSettings',
      focusMode: 'devProductivityHub.openFocusModeSettings',
      contextSwitcher: 'devProductivityHub.openSettings',
      sentry: 'devProductivityHub.openSentrySettings',
      github: 'devProductivityHub.openGitHubSettings',
      notifications: 'devProductivityHub.openNotificationSettings',
      ai: 'devProductivityHub.openSettings',
      mcp: 'devProductivityHub.openSettings'
    };

    return commandMap[feature];
  }

  /**
   * Validate a specific feature's configuration
   * @param feature Feature name to validate
   * @returns Validation result for the specific feature
   */
  async validateFeature(feature: keyof ExtensionConfig): Promise<ValidationResult> {
    const errors: string[] = [];
    const config = await this.getConfig();

    switch (feature) {
      case 'sentry':
        if (config.sentry.enabled) {
          if (!config.sentry.apiToken || config.sentry.apiToken.trim() === '') {
            errors.push('Sentry API token is required');
          }
          if (!config.sentry.organization || config.sentry.organization.trim() === '') {
            errors.push('Sentry organization is required');
          }
          if (config.sentry.projects.length === 0) {
            errors.push('At least one Sentry project must be specified');
          }
          if (config.sentry.updateInterval < 5 || config.sentry.updateInterval > 1440) {
            errors.push('Update interval must be between 5 and 1440 minutes');
          }
          if (config.sentry.errorThreshold < 1) {
            errors.push('Error threshold must be at least 1');
          }
        }
        break;

      case 'github':
        if (config.github.enabled) {
          if (!config.github.token || config.github.token.trim() === '') {
            errors.push('GitHub token is required');
          }
          if (config.github.repositories.length === 0) {
            errors.push('At least one GitHub repository must be specified');
          }
          const invalidRepos = config.github.repositories.filter(repo => !repo.match(/^[\w-]+\/[\w-]+$/));
          if (invalidRepos.length > 0) {
            errors.push(`Invalid repository format: ${invalidRepos.join(', ')}`);
          }
          if (config.github.updateInterval < 5 || config.github.updateInterval > 1440) {
            errors.push('Update interval must be between 5 and 1440 minutes');
          }
          if (config.github.eventTypes.length === 0) {
            errors.push('At least one event type must be selected');
          }
        }
        break;

      case 'focusMode':
        if (config.focusMode.enabled) {
          if (config.focusMode.defaultDuration < 1 || config.focusMode.defaultDuration > 120) {
            errors.push('Default duration must be between 1 and 120 minutes');
          }
        }
        break;

      case 'notifications':
        if (config.notifications.batchInterval < 1 || config.notifications.batchInterval > 120) {
          errors.push('Batch interval must be between 1 and 120 minutes');
        }
        if (config.notifications.lowPriorityBatchInterval < 15 || config.notifications.lowPriorityBatchInterval > 1440) {
          errors.push('Low priority batch interval must be between 15 and 1440 minutes');
        }
        if (config.notifications.lowPriorityBatchInterval < config.notifications.batchInterval) {
          errors.push('Low priority interval must be >= medium priority interval');
        }
        break;
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
