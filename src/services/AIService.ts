import * as vscode from 'vscode';

/**
 * AI prompt result
 */
export interface AIPromptResult {
  /** Whether the AI request was successful */
  success: boolean;
  
  /** Generated text response */
  text?: string;
  
  /** Error message if request failed */
  error?: string;
}

/**
 * Todo generation request
 */
export interface TodoGenerationRequest {
  /** Source of the data (e.g., 'sentry', 'github') */
  source: string;
  
  /** Raw data from the agent */
  data: unknown;
  
  /** Optional context about the data */
  context?: string;
}

/**
 * Generated todo structure
 */
export interface GeneratedTodo {
  /** Main todo title */
  title: string;
  
  /** Detailed description */
  description?: string;
  
  /** Suggested sub-tasks */
  subtasks?: string[];
  
  /** Additional notes */
  notes?: string;
  
  /** Suggested priority */
  priority?: 'low' | 'medium' | 'high';
  
  /** Suggested tags */
  tags?: string[];
}

/**
 * AI Service interface
 * Provides access to VS Code's language model API (Copilot)
 */
export interface IAIService {
  /**
   * Check if AI/Copilot is available
   */
  isAvailable(): Promise<boolean>;
  
  /**
   * Generate todos from agent data using AI
   * @param request Todo generation request
   * @returns Array of generated todos
   */
  generateTodos(request: TodoGenerationRequest): Promise<GeneratedTodo[]>;
  
  /**
   * Send a custom prompt to the AI
   * @param prompt The prompt text
   * @returns AI response
   */
  sendPrompt(prompt: string): Promise<AIPromptResult>;
}

/**
 * AI Service implementation
 * Uses VS Code's language model API to generate intelligent todos
 */
export class AIService implements IAIService {
  private userConsent: boolean | undefined;
  
  /**
   * Get the best available language model
   * Tries to use Copilot models in order of preference
   */
  private async getBestModel(): Promise<vscode.LanguageModelChat | undefined> {
    // Try different model families in order of preference
    const modelPreferences = [
      { vendor: 'copilot', family: 'gpt-4o' },
      { vendor: 'copilot', family: 'gpt-4' },
      { vendor: 'copilot', family: 'gpt-3.5-turbo' }
    ];

    for (const selector of modelPreferences) {
      try {
        const models = await vscode.lm.selectChatModels(selector);
        if (models.length > 0) {
          console.log(`Using language model: ${selector.vendor}/${selector.family}`);
          return models[0];
        }
      } catch (error) {
        // Try next model
        continue;
      }
    }

    return undefined;
  }

  async isAvailable(): Promise<boolean> {
    const model = await this.getBestModel();
    return model !== undefined;
  }
  
  /**
   * Request user consent to use Copilot
   */
  private async requestUserConsent(): Promise<boolean> {
    if (this.userConsent !== undefined) {
      return this.userConsent;
    }

    const response = await vscode.window.showInformationMessage(
      'Dev Productivity Hub would like to use GitHub Copilot to generate intelligent todos from agent data. This will send data to GitHub Copilot for processing.',
      { modal: true },
      'Allow',
      'Deny'
    );

    this.userConsent = response === 'Allow';
    return this.userConsent;
  }

  async generateTodos(request: TodoGenerationRequest): Promise<GeneratedTodo[]> {
    // Check if AI is enabled in settings
    const aiEnabled = vscode.workspace.getConfiguration('devProductivityHub').get('ai.enabled', true);
    if (!aiEnabled) {
      return this.generateBasicTodos(request);
    }

    const available = await this.isAvailable();
    
    if (!available) {
      // Fallback to basic todo generation without AI
      return this.generateBasicTodos(request);
    }

    // Request user consent before using Copilot
    const hasConsent = await this.requestUserConsent();
    if (!hasConsent) {
      console.log('User denied Copilot access, using basic todo generation');
      return this.generateBasicTodos(request);
    }

    try {
      const prompt = this.buildTodoGenerationPrompt(request);
      const result = await this.sendPrompt(prompt);

      if (!result.success || !result.text) {
        return this.generateBasicTodos(request);
      }

      // Parse AI response as JSON
      return this.parseTodoResponse(result.text);
    } catch (error) {
      console.error('AI todo generation failed:', error);
      return this.generateBasicTodos(request);
    }
  }

  async sendPrompt(prompt: string): Promise<AIPromptResult> {
    try {
      const model = await this.getBestModel();
      
      if (!model) {
        return {
          success: false,
          error: 'No language model available'
        };
      }

      const messages = [
        vscode.LanguageModelChatMessage.User(prompt)
      ];

      const response = await model.sendRequest(messages, {}, new vscode.CancellationTokenSource().token);
      
      let text = '';
      for await (const chunk of response.text) {
        text += chunk;
      }

      return {
        success: true,
        text
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Build a prompt for todo generation
   */
  private buildTodoGenerationPrompt(request: TodoGenerationRequest): string {
    const dataJson = JSON.stringify(request.data, null, 2);
    
    return `You are a productivity assistant helping a developer manage their tasks.

Source: ${request.source}
${request.context ? `Context: ${request.context}\n` : ''}
Data:
${dataJson}

Based on this data, generate actionable todos for the developer. For each todo:
1. Create a clear, concise title
2. Add a detailed description explaining what needs to be done
3. Break it down into 2-4 specific sub-tasks
4. Add helpful notes with suggestions or context
5. Assign an appropriate priority (low, medium, high)
6. Suggest relevant tags

Return your response as a JSON array of todos with this structure:
[
  {
    "title": "Main task title",
    "description": "Detailed description",
    "subtasks": ["Subtask 1", "Subtask 2"],
    "notes": "Additional helpful information",
    "priority": "high",
    "tags": ["bug", "urgent"]
  }
]

Only return the JSON array, no additional text.`;
  }

  /**
   * Parse AI response into GeneratedTodo array
   */
  private parseTodoResponse(text: string): GeneratedTodo[] {
    try {
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || text.match(/(\[[\s\S]*\])/);
      const jsonText = jsonMatch ? jsonMatch[1] : text;
      
      const parsed = JSON.parse(jsonText);
      
      if (Array.isArray(parsed)) {
        return parsed;
      }
      
      return [parsed];
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      return [];
    }
  }

  /**
   * Generate basic todos without AI (fallback)
   */
  private generateBasicTodos(request: TodoGenerationRequest): GeneratedTodo[] {
    const todos: GeneratedTodo[] = [];
    
    switch (request.source) {
      case 'sentry':
        if (Array.isArray(request.data)) {
          request.data.forEach((error: unknown) => {
            const errorData = error as { title?: string; message?: string };
            todos.push({
              title: `Fix: ${errorData.title || errorData.message || 'Unknown error'}`,
              description: errorData.message || 'No description available',
              priority: 'high',
              tags: ['bug', 'sentry']
            });
          });
        }
        break;
        
      case 'github':
        if (Array.isArray(request.data)) {
          request.data.forEach((item: unknown) => {
            const itemData = item as { title?: string; body?: string };
            todos.push({
              title: itemData.title || 'GitHub item',
              description: itemData.body || 'No description',
              priority: 'medium',
              tags: ['github']
            });
          });
        }
        break;
        
      default:
        todos.push({
          title: `Review ${request.source} data`,
          description: 'New data available from agent',
          priority: 'medium',
          tags: [request.source]
        });
    }
    
    return todos;
  }
}
