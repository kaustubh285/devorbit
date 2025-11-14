# Install DevOrbit from Source 🛰️

Simple guide for developers to install and run DevOrbit directly from the source code.

## For Users: Quick Install

### Prerequisites
- Node.js 20.x or higher
- VS Code 1.85.0 or higher

### Installation Steps

```bash
# 1. Clone the repository
git clone https://github.com/YOUR-USERNAME/devorbit.git
cd devorbit

# 2. Install dependencies
npm install

# 3. Build the extension
npm run build

# 4. Open in VS Code
code .

# 5. Press F5 to launch Extension Development Host
# The extension will run in a new VS Code window
```

That's it! The extension is now running in development mode.

## Alternative: Install as VSIX

If you want to install it like a regular extension:

```bash
# 1. Clone and build
git clone https://github.com/YOUR-USERNAME/devorbit.git
cd devorbit
npm install
npm run build

# 2. Package the extension
npm install -g @vscode/vsce
vsce package

# 3. Install the .vsix file
code --install-extension devorbit-0.1.0.vsix
```

Now restart VS Code and the extension will be permanently installed.

### Uninstall
```bash
code --uninstall-extension devorbit.devorbit
```

## For Contributors: Development Setup

### Setup
```bash
git clone https://github.com/YOUR-USERNAME/devorbit.git
cd devorbit
npm install
```

### Development Workflow

```bash
# Watch mode (auto-rebuild on changes)
npm run watch

# In VS Code, press F5 to launch Extension Development Host
# Make changes, reload the extension window (Ctrl+R / Cmd+R)
```

### Testing
```bash
# Build
npm run build

# Lint
npm run lint

# Format
npm run format
```

### Project Structure
```
devorbit/
├── src/                    # Source code
│   ├── extension.ts       # Entry point
│   ├── managers/          # Feature managers
│   ├── services/          # Core services
│   ├── ui/                # UI components
│   └── types/             # TypeScript types
├── media/                 # Icons and assets
├── dist/                  # Compiled output
└── package.json           # Extension manifest
```

## Troubleshooting

### "Cannot find module" errors
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Extension doesn't activate
- Check the Output panel (View → Output → DevOrbit)
- Look for errors in the Debug Console
- Make sure you pressed F5 (not just opened the folder)

### Changes not reflecting
- Reload the Extension Development Host window (Ctrl+R / Cmd+R)
- Or restart the debug session (Stop and F5 again)

### Build errors
```bash
# Check TypeScript errors
npm run lint

# Clean build
rm -rf dist
npm run build
```

## Features Available

✅ **Currently Working:**
- Todo List Management
- Snippet Manager
- Focus Mode (Pomodoro timer)
- Quick Links
- Smart Notifications

⏳ **Coming Soon:**
- Sentry Integration (MCP)
- GitHub Integration (MCP)
- Universal MCP Agent

## Contributing

Want to contribute? Great!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Test thoroughly
5. Commit: `git commit -m 'Add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request

## Support

- **Issues**: https://github.com/YOUR-USERNAME/devorbit/issues
- **Discussions**: https://github.com/YOUR-USERNAME/devorbit/discussions

---

**Made with ❤️ for developers who want to stay in orbit.**
