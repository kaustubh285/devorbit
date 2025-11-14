# Accessibility Features

The Dev Productivity Hub extension is designed with accessibility in mind, ensuring that all users can effectively use the extension regardless of their abilities.

## Keyboard Navigation

### Tree Views (Todo, Snippets, Notifications, Quick Links, MCP Tools)

All tree views support full keyboard navigation:

- **Arrow Keys**: Navigate between items
- **Enter**: Activate the selected item (insert snippet, open link, toggle todo, etc.)
- **Space**: Toggle checkboxes (for todos)
- **Tab**: Move focus between UI elements
- **Context Menu Key**: Open context menu for the selected item

### Snippet Bar

The horizontal snippet bar is fully keyboard accessible:

- **Tab**: Navigate between snippets, shortcuts, and the add button
- **Enter or Space**: Activate the focused item
- **Arrow Keys**: Navigate within the toolbar
- **Escape**: Close context menus

### Focus Mode

Focus mode controls are accessible via:

- **Keyboard Shortcut**: `Ctrl+Shift+F` (Mac: `Cmd+Shift+F`)
- **Command Palette**: Search for "Toggle Focus Mode"
- **Status Bar**: Click the focus timer in the status bar

## Screen Reader Support

### ARIA Labels

All interactive elements include descriptive ARIA labels:

- **Todo Items**: Announces status (active/completed), priority, title, description, and tags
- **Snippets**: Announces snippet name, language, and provides preview of content
- **Notifications**: Announces priority, source, title, message, timestamp, and status
- **Quick Links**: Announces link type, label, and target
- **MCP Tools**: Announces tool name and enabled/disabled status

### ARIA Roles

Appropriate ARIA roles are assigned to all components:

- **Tree Views**: `role="tree"` with `role="treeitem"` for items
- **Snippet Bar**: `role="toolbar"` with `role="button"` for items
- **Context Menus**: `role="menu"` with `role="menuitem"` for items
- **Checkboxes**: `role="checkbox"` for todo items and MCP tool toggles
- **Links**: `role="link"` for quick links and notification links

### Live Regions

Dynamic content updates are announced to screen readers:

- Notification arrivals
- Focus mode timer updates
- Todo completion status changes
- MCP tool status changes

## Visual Accessibility

### Theme Compatibility

All UI components respect VS Code's theme settings:

- **Light Themes**: Optimized contrast and colors
- **Dark Themes**: Optimized contrast and colors
- **High Contrast Themes**: Enhanced borders and contrast ratios

### High Contrast Mode

When high contrast mode is detected:

- All borders are enhanced (2px instead of 1px)
- Contrast borders are added to all interactive elements
- Badge and priority indicators include borders for better visibility

### Color Independence

Information is never conveyed by color alone:

- **Priority Levels**: Use both color and text labels (High/Medium/Low)
- **Status Indicators**: Use both color and icons
- **Notification Sources**: Use both color and text badges

### Focus Indicators

All interactive elements have clear focus indicators:

- **2px solid outline** using VS Code's focus border color
- **2px offset** for better visibility
- Visible on all interactive elements (buttons, links, tree items, etc.)

## Reduced Motion Support

The extension respects the `prefers-reduced-motion` setting:

- Animations are reduced to minimal duration (0.01ms)
- Transitions are simplified
- No auto-playing animations

## Font and Text

### Scalability

All text respects VS Code's font settings:

- Uses `var(--vscode-font-family)` for font family
- Uses `var(--vscode-font-size)` for font size
- Uses `var(--vscode-font-weight)` for font weight

### Readability

- Minimum font size: 11px (for badges and metadata)
- Standard font size: 13px (for body text)
- Line height: 1.4-1.5 for optimal readability
- No text smaller than 11px

## Testing with Assistive Technologies

The extension has been designed to work with:

- **Screen Readers**: NVDA, JAWS, VoiceOver
- **Keyboard Navigation**: Full keyboard support without mouse
- **Voice Control**: All commands accessible via Command Palette
- **Screen Magnifiers**: Proper zoom and scaling support

## Accessibility Shortcuts

### Global Shortcuts

- `Ctrl+Shift+T` (Mac: `Cmd+Shift+T`): Add new todo
- `Ctrl+Shift+S` (Mac: `Cmd+Shift+S`): Add new snippet
- `Ctrl+Shift+F` (Mac: `Cmd+Shift+F`): Toggle focus mode
- `Ctrl+Shift+L` (Mac: `Cmd+Shift+L`): Add quick link
- `Ctrl+Shift+R` (Mac: `Cmd+Shift+R`): Create reminder

### Command Palette

All features are accessible via the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`):

- Search for "Dev Hub" to see all available commands
- Commands are organized by category
- Keyboard shortcuts are displayed next to commands

## Reporting Accessibility Issues

If you encounter any accessibility issues, please report them:

1. Open an issue on the GitHub repository
2. Include details about:
   - Your assistive technology (screen reader, keyboard, etc.)
   - The specific issue you encountered
   - Steps to reproduce the issue
   - Your VS Code version and theme

## Accessibility Standards

This extension aims to meet:

- **WCAG 2.1 Level AA** compliance
- **Section 508** compliance
- **VS Code Accessibility Guidelines**

## Future Improvements

Planned accessibility enhancements:

- [ ] Customizable keyboard shortcuts for all actions
- [ ] Voice command integration
- [ ] Enhanced screen reader announcements for complex interactions
- [ ] Accessibility settings panel
- [ ] Keyboard shortcut cheat sheet

## Resources

- [VS Code Accessibility Documentation](https://code.visualstudio.com/docs/editor/accessibility)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
