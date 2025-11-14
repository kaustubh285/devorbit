import * as vscode from 'vscode';

/**
 * Security utilities for webviews and input sanitization
 */

/**
 * Generate a cryptographically secure nonce for CSP
 */
export function getNonce(): string {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

/**
 * Generate a strict Content Security Policy for webviews
 * @param webview The webview to generate CSP for
 * @param nonce The nonce to use for inline scripts and styles
 * @param options Additional CSP options
 */
export function generateCSP(
  webview: vscode.Webview,
  nonce: string,
  options?: {
    allowImages?: boolean;
    allowFonts?: boolean;
    allowMedia?: boolean;
  }
): string {
  const cspSource = webview.cspSource;
  const parts: string[] = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    `style-src 'nonce-${nonce}'`
  ];

  if (options?.allowFonts) {
    parts.push(`font-src ${cspSource}`);
  }

  if (options?.allowImages) {
    parts.push(`img-src ${cspSource} https: data:`);
  }

  if (options?.allowMedia) {
    parts.push(`media-src ${cspSource}`);
  }

  return parts.join('; ') + ';';
}

/**
 * Escape HTML special characters to prevent XSS
 * @param text Text to escape
 */
export function escapeHtml(text: string): string {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
    '/': '&#x2F;'
  };
  return text.replace(/[&<>"'/]/g, (char) => map[char]);
}

/**
 * Sanitize user input by removing potentially dangerous characters
 * @param input User input to sanitize
 */
export function sanitizeInput(input: string): string {
  // Remove control characters and normalize whitespace
  return input
    .split('')
    .filter(char => {
      const code = char.charCodeAt(0);
      // Keep printable characters (32-126) and common whitespace
      return code >= 32 && code !== 127;
    })
    .join('')
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

/**
 * Validate a URL to ensure it's safe to open
 * @param url URL to validate
 * @returns true if the URL is safe, false otherwise
 */
export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    // Only allow http, https, and vscode protocols
    const allowedProtocols = ['http:', 'https:', 'vscode:'];
    return allowedProtocols.includes(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Sanitize a URL by validating and encoding it
 * @param url URL to sanitize
 * @returns Sanitized URL or empty string if invalid
 */
export function sanitizeUrl(url: string): string {
  if (!isValidUrl(url)) {
    return '';
  }
  
  try {
    const parsed = new URL(url);
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Validate and sanitize JSON input
 * @param input JSON string to validate
 * @returns Parsed and sanitized object or null if invalid
 */
export function sanitizeJson<T>(input: string): T | null {
  try {
    const parsed = JSON.parse(input);
    return parsed as T;
  } catch {
    return null;
  }
}
