# Complete Reset Instructions

The Notes feature code is built correctly, but VS Code is likely caching the old extension. Follow these steps EXACTLY:

## Step 1: Close Everything
1. Close ALL VS Code windows
2. Wait 5 seconds

## Step 2: Clean Build
```bash
cd /path/to/devorbit
rm -rf dist/
npm run build
```

## Step 3: Start Fresh
1. Open VS Code
2. Open this project folder
3. Press F5 (this will open Extension Development Host)
4. **IMPORTANT**: In the Extension Development Host window, press `Cmd+Shift+P` (or `Ctrl+Shift+P`)
5. Type: `Developer: Reload Window`
6. Press Enter

## Step 4: Check Debug Console
1. In your MAIN VS Code window (not the Extension Development Host), go to View → Debug Console
2. You should see:
   ```
   [DevOrbit] Initializing Notes Manager...
   - Notes Manager initialized
   [NotesUIManager] Constructor called
   [NotesUIManager] WebviewProvider created
   [NotesUIManager] Commands registered
   [NotesUIManager] WebviewProvider registered with viewType: devProductivityHub.notesView
   ```

## Step 5: Verify Notes Panel
1. In the Extension Development Host window, click the DevOrbit icon (🛰️) in the activity bar
2. You should see 5 panels:
   - Todo List
   - **Notes** ← Should be here!
   - Snippets
   - Quick Links
   - Notifications

## If Still Not Working

Try this nuclear option:

```bash
# 1. Stop all VS Code processes
pkill -9 "Code"

# 2. Clean everything
rm -rf dist/
rm -rf ~/.vscode/extensions/*devorbit*
rm -rf ~/Library/Application\ Support/Code/User/workspaceStorage/*

# 3. Rebuild
npm run build

# 4. Start VS Code fresh
code .

# 5. Press F5
```

## Alternative: Package and Install

If the debug session isn't working, try installing as a real extension:

```bash
# 1. Package
npm install -g @vscode/vsce
vsce package

# 2. Install
code --install-extension devorbit-0.1.0.vsix

# 3. Restart VS Code completely

# 4. Check if Notes panel appears
```

## Debug: Check if Code is in Bundle

```bash
grep -o "NotesManager" dist/extension.js | wc -l
```

Should show a number greater than 0 (like 6 or more).

If it shows 0, the build failed. Run `npm run build` again.
