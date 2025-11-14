import * as vscode from 'vscode';
import { IQuickLinkManager, QuickLink } from '../types/quicklink.types';
import { IStorageService } from '../services/StorageService';
import { randomUUID } from 'crypto';
import { sanitizeInput, isValidUrl } from '../utils/security';

const QUICKLINK_STORAGE_KEY = 'devhub.quicklinks';

/**
 * Quick Link Manager implementation
 */
export class QuickLinkManager implements IQuickLinkManager {
  constructor(private readonly storageService: IStorageService) {}

  async getLinks(): Promise<QuickLink[]> {
    const data = await this.storageService.get<{ links: QuickLink[] }>(
      QUICKLINK_STORAGE_KEY,
      'workspace'
    );
    return data?.links || [];
  }

  async addLink(link: QuickLink): Promise<void> {
    const links = await this.getLinks();
    if (!link.id) {
      link.id = randomUUID();
    }
    
    // Sanitize and validate inputs
    const sanitizedLink: QuickLink = {
      ...link,
      label: sanitizeInput(link.label),
      target: sanitizeInput(link.target),
      icon: link.icon ? sanitizeInput(link.icon) : undefined
    };
    
    if (!sanitizedLink.label || sanitizedLink.label.length === 0) {
      throw new Error('Link label cannot be empty');
    }
    if (!sanitizedLink.target || sanitizedLink.target.length === 0) {
      throw new Error('Link target cannot be empty');
    }
    
    // Validate URL if type is url
    if (sanitizedLink.type === 'url' && !isValidUrl(sanitizedLink.target)) {
      throw new Error('Invalid URL format. Only http, https, and vscode protocols are allowed');
    }
    
    links.push(sanitizedLink);
    await this.saveLinks(links);
  }

  async updateLink(id: string, updates: Partial<QuickLink>): Promise<void> {
    const links = await this.getLinks();
    const index = links.findIndex(l => l.id === id);
    if (index === -1) {
      throw new Error(`Link with id ${id} not found`);
    }
    
    // Sanitize text inputs if they're being updated
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.label !== undefined) {
      sanitizedUpdates.label = sanitizeInput(sanitizedUpdates.label);
      if (!sanitizedUpdates.label || sanitizedUpdates.label.length === 0) {
        throw new Error('Link label cannot be empty');
      }
    }
    if (sanitizedUpdates.target !== undefined) {
      sanitizedUpdates.target = sanitizeInput(sanitizedUpdates.target);
      if (!sanitizedUpdates.target || sanitizedUpdates.target.length === 0) {
        throw new Error('Link target cannot be empty');
      }
      
      // Validate URL if type is url
      const linkType = sanitizedUpdates.type || links[index].type;
      if (linkType === 'url' && !isValidUrl(sanitizedUpdates.target)) {
        throw new Error('Invalid URL format. Only http, https, and vscode protocols are allowed');
      }
    }
    if (sanitizedUpdates.icon !== undefined) {
      sanitizedUpdates.icon = sanitizeInput(sanitizedUpdates.icon);
    }
    
    links[index] = { ...links[index], ...sanitizedUpdates, id: links[index].id };
    await this.saveLinks(links);
  }

  async deleteLink(id: string): Promise<void> {
    const links = await this.getLinks();
    const filtered = links.filter(l => l.id !== id);
    if (filtered.length === links.length) {
      throw new Error(`Link with id ${id} not found`);
    }
    await this.saveLinks(filtered);
  }

  async openLink(id: string): Promise<void> {
    const links = await this.getLinks();
    const link = links.find(l => l.id === id);
    if (!link) {
      throw new Error(`Link with id ${id} not found`);
    }

    switch (link.type) {
      case 'url': {
        // Validate URL before opening
        if (!isValidUrl(link.target)) {
          throw new Error('Invalid or unsafe URL');
        }
        await vscode.env.openExternal(vscode.Uri.parse(link.target));
        break;
      }
      case 'file': {
        const doc = await vscode.workspace.openTextDocument(link.target);
        await vscode.window.showTextDocument(doc);
        break;
      }
      case 'command': {
        await vscode.commands.executeCommand(link.target);
        break;
      }
    }
  }

  private async saveLinks(links: QuickLink[]): Promise<void> {
    await this.storageService.set(QUICKLINK_STORAGE_KEY, { links }, 'workspace');
  }
}
