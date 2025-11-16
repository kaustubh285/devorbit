# Notes Feature Troubleshooting

## "There is no data provider registered" Error

This error means the webview provider isn't registered. Here's how to fix it:

### Solution 1: Reload the Extension Development Host

1. In the Extension Development Host window (the one that opened when you pressed F5)
2. Press `Ctrl+R` (Windows/Linux) or `Cmd+R` (macOS) to reload
3. Or use Command Palette: `Developer: Reload Window`

### Solution 2: Restart the Debug Session

1. Stop the current debug session (click the red square in VS Code)
2. Rebuild: `npm run build`
3. Press F5 again to start a new Extension Development Host

### Solution 3: Check if Notes is Enabled

1. In the Extension Development Host, open Settings
2. Search for "devProductivityHub.notes.enabled"
3. Make sure it's checked (enabled)
4. Reload the window

### Solution 4: Check the Console

1. In the Extension Development Host, open Help → Toggle Developer Tools
2. Go to the Console tab
3. Look for "Notes Manager initialized" message
4. If you don't see it, the feature might be disabled or there's an initialization error

### Verification Steps

After reloading, you should see:

1. **DevOrbit icon** in the activity bar (🛰️)
2. **Five panels** in the sidebar:
   - Todo List
   - **Notes** ← Should be here!
   - Snippets
   - Quick Links
   - Notifications

3. **Notes panel** should show:
   - Header with "Quick Notes" and trash icon
   - Large text area with placeholder text
   - Footer with "0 characters | 0 lines"

### Still Not Working?

Run these commands:

```bash
# Clean build
rm -rf dist
npm run build

# Check if Notes files are compiled
ls -la dist/

# Restart VS Code completely
# Then press F5 again
```

### Debug Checklist

- [ ] Extension built successfully (`npm run build`)
- [ ] Extension Development Host window reloaded (`Ctrl+R` / `Cmd+R`)
- [ ] DevOrbit icon visible in activity bar
- [ ] Notes panel visible between Todo and Snippets
- [ ] Console shows "Notes Manager initialized"
- [ ] Settings show `devProductivityHub.notes.enabled: true`

## Common Issues

### Issue: Notes panel is empty/blank
**Solution:** The webview might not have loaded. Try clicking on another panel and back to Notes.

### Issue: Can't type in Notes
**Solution:** Click inside the text area to focus it.

### Issue: Notes not saving
**Solution:** Check the footer - it should show "Saving..." then "Saved" after you type.

### Issue: Notes disappeared after reload
**Solution:** Notes are stored in workspace storage. Make sure you're in the same workspace.

---

**Quick Test:**
1. Stop debug session
2. Run: `npm run build`
3. Press F5
4. In Extension Development Host, press `Ctrl+R` / `Cmd+R`
5. Click DevOrbit icon in activity bar
6. Notes panel should be visible!
