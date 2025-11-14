# Media Assets

This directory contains all UI assets and styles for the Dev Productivity Hub extension.

## Directory Structure

```
media/
├── icons/              # SVG icons for the extension
│   ├── activity-bar-icon.svg
│   ├── priority-high.svg
│   ├── priority-medium.svg
│   ├── priority-low.svg
│   ├── snippet-code.svg
│   ├── snippet-shortcut.svg
│   ├── notification-sentry.svg
│   ├── notification-github.svg
│   ├── notification-focus.svg
│   └── notification-mcp.svg
├── styles/             # CSS stylesheets for webviews
│   ├── common.css
│   ├── snippet-bar.css
│   └── notification-history.css
└── icon.png           # Extension marketplace icon (placeholder)
```

## Icons

### Activity Bar Icon
- **File**: `activity-bar-icon.svg`
- **Usage**: Main activity bar icon for the extension
- **Size**: 24x24px
- **Description**: Checklist-style icon representing productivity

### Priority Icons
- **High Priority**: `priority-high.svg` - Red triangle with exclamation
- **Medium Priority**: `priority-medium.svg` - Yellow circle with exclamation
- **Low Priority**: `priority-low.svg` - Green circle with checkmark

### Snippet Icons
- **Code Snippet**: `snippet-code.svg` - Code brackets icon
- **Shortcut**: `snippet-shortcut.svg` - Arrow up icon

### Notification Source Icons
- **Sentry**: `notification-sentry.svg` - Purple diamond with alert
- **GitHub**: `notification-github.svg` - GitHub logo in purple
- **Focus**: `notification-focus.svg` - Blue target/focus icon
- **MCP**: `notification-mcp.svg` - Teal checkmark in square

## Styles

### common.css
Base styles shared across all webviews:
- CSS variables for consistent theming
- Reset and base styles
- Typography system
- Button components
- Input field styles
- Utility classes
- Badge components
- High contrast theme support
- Reduced motion support

### snippet-bar.css
Styles for the horizontal snippet bar webview:
- Toolbar layout
- Snippet and shortcut items
- Context menus
- Tooltips
- Hover and focus states
- Responsive design
- Keyboard navigation styles

### notification-history.css
Styles for the notification history panel:
- Notification cards
- Priority badges
- Source badges
- Action buttons
- Empty state
- Filter indicators
- Loading states
- Responsive design

## Theme Compatibility

All styles use VS Code CSS variables for automatic theme compatibility:

- `--vscode-foreground` - Text color
- `--vscode-background` - Background color
- `--vscode-button-background` - Button background
- `--vscode-focusBorder` - Focus outline color
- And many more...

## Accessibility Features

All assets and styles include accessibility features:

- **ARIA labels** on all interactive elements
- **Focus indicators** with 2px outlines
- **High contrast mode** support with enhanced borders
- **Keyboard navigation** support
- **Screen reader** compatible markup
- **Reduced motion** support

## Usage in Code

### Icons in package.json
```json
{
  "icon": "media/icon.png",
  "viewsContainers": {
    "activitybar": [{
      "icon": "media/icons/activity-bar-icon.svg"
    }]
  }
}
```

### Icons in TypeScript
```typescript
// Using theme icons
new vscode.ThemeIcon('arrow-up', new vscode.ThemeColor('testing.iconFailed'));

// Using custom SVG icons
const iconPath = vscode.Uri.joinPath(extensionUri, 'media', 'icons', 'priority-high.svg');
```

### Styles in Webviews
```typescript
// Link to CSS file
const styleUri = webview.asWebviewUri(
  vscode.Uri.joinPath(extensionUri, 'media', 'styles', 'common.css')
);

// Or inline styles with nonce
const styles = `<style nonce="${nonce}">...</style>`;
```

## Design Guidelines

### Colors
- Use VS Code theme colors for consistency
- Never rely on color alone to convey information
- Provide text labels alongside color indicators

### Icons
- Keep icons simple and recognizable
- Use 16x16px for inline icons
- Use 24x24px for activity bar icons
- Ensure icons work in both light and dark themes

### Typography
- Use VS Code's font family and size variables
- Minimum font size: 11px
- Standard font size: 13px
- Line height: 1.4-1.5 for readability

### Spacing
- Use consistent spacing scale (4px, 8px, 12px, 16px, 24px)
- Maintain adequate touch targets (minimum 24x24px)
- Provide sufficient padding for readability

## Maintenance

When adding new assets:

1. Follow the existing naming convention
2. Ensure SVG icons use `currentColor` for theme compatibility
3. Test in both light and dark themes
4. Test in high contrast mode
5. Verify accessibility with screen readers
6. Update this README with new assets

## License

All icons and styles are part of the Dev Productivity Hub extension and follow the same license as the extension.
