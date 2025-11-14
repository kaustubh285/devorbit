import * as vscode from 'vscode';
import { QuickLinkManager } from './QuickLinkManager';
import { QuickLink, QuickLinkType } from '../types/quicklink.types';
import { randomUUID } from 'crypto';

export class QuickLinkUIManager {
  constructor(
    private readonly linkManager: QuickLinkManager,
    private readonly context: vscode.ExtensionContext
  ) {}

  async addLink(): Promise<void> {
    const type = await vscode.window.showQuickPick([
      { label: '$(link) URL', value: 'url' as QuickLinkType },
      { label: '$(file) File', value: 'file' as QuickLinkType },
      { label: '$(terminal) Command', value: 'command' as QuickLinkType }
    ], { placeHolder: 'Select link type' });

    if (!type) {
      return;
    }

    const label = await vscode.window.showInputBox({
      prompt: 'Enter link label',
      placeHolder: 'e.g., Project Dashboard'
    });

    if (!label) {
      return;
    }

    let target: string | undefined;
    switch (type.value) {
      case 'url':
        target = await vscode.window.showInputBox({
          prompt: 'Enter URL',
          placeHolder: 'https://example.com'
        });
        break;
      case 'file':
        const files = await vscode.window.showOpenDialog({
          canSelectFiles: true,
          canSelectFolders: false,
          canSelectMany: false
        });
        target = files?.[0]?.fsPath;
        break;
      case 'command':
        target = await vscode.window.showInputBox({
          prompt: 'Enter VS Code command ID',
          placeHolder: 'workbench.action.openSettings'
        });
        break;
    }

    if (!target) {
      return;
    }

    const link: QuickLink = {
      id: randomUUID(),
      label,
      type: type.value,
      target
    };

    await this.linkManager.addLink(link);
    vscode.window.showInformationMessage('Quick link added');
  }

  async editLink(id: string): Promise<void> {
    const links = await this.linkManager.getLinks();
    const link = links.find(l => l.id === id);
    if (!link) {
      return;
    }

    const label = await vscode.window.showInputBox({
      prompt: 'Enter link label',
      value: link.label
    });

    if (label) {
      await this.linkManager.updateLink(id, { label });
      vscode.window.showInformationMessage('Quick link updated');
    }
  }

  async deleteLink(id: string): Promise<void> {
    const confirm = await vscode.window.showWarningMessage(
      'Delete this quick link?',
      'Yes',
      'No'
    );

    if (confirm === 'Yes') {
      await this.linkManager.deleteLink(id);
      vscode.window.showInformationMessage('Quick link deleted');
    }
  }
}
