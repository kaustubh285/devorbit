# DevOrbit Publishing Guide 🚀

Complete guide to package and publish your VS Code extension to the marketplace.

## Prerequisites

### 1. Install VSCE (VS Code Extension Manager)

```bash
npm install -g @vscode/vsce
```

### 2. Create a Microsoft/Azure Account

You'll need this to publish to the VS Code Marketplace.

- Go to https://login.microsoftonline.com/
- Sign up or sign in with your Microsoft account

## Step 1: Test Your Extension Locally

Before publishing, make sure everything works:

```bash
# Install dependencies
npm install

# Build the extension
npm run build

# Test in VS Code
# Press F5 in VS Code to open Extension Development Host
# Or run:
code --extensionDevelopmentPath=$PWD
```

### Test Checklist:
- [ ] Extension activates without errors
- [ ] All commands work (Todo, Snippets, Focus Mode, etc.)
- [ ] Icons appear correctly in activity bar
- [ ] Settings are accessible
- [ ] No console errors

## Step 2: Package Your Extension

Create a `.vsix` file that can be installed locally or shared:

```bash
# Package the extension
npm run package

# Or directly:
vsce package

# This creates: devorbit-0.1.0.vsix
```

### Test the Package:

```bash
# Install the packaged extension
code --install-extension devorbit-0.1.0.vsix

# Uninstall when done testing
code --uninstall-extension devorbit.devorbit
```

## Step 3: Create a Publisher Account

### A. Get a Personal Access Token (PAT)

1. Go to https://dev.azure.com/
2. Click on your profile (top right) → "Personal access tokens"
3. Click "+ New Token"
4. Configure:
   - **Name**: `vscode-marketplace` (or any name)
   - **Organization**: All accessible organizations
   - **Expiration**: 90 days (or custom)
   - **Scopes**: Click "Show all scopes" → Check **"Marketplace" → "Manage"**
5. Click "Create"
6. **IMPORTANT**: Copy the token immediately (you won't see it again!)

### B. Create a Publisher

```bash
# Login with your PAT
vsce login <publisher-name>
# Paste your PAT when prompted

# Or create a new publisher
vsce create-publisher <publisher-name>
```

**Publisher Name Guidelines:**
- Use lowercase letters, numbers, and hyphens
- Example: `devorbit`, `your-name`, `your-company`
- This will be part of your extension ID: `publisher.extension-name`

### C. Update package.json

Update the `publisher` field in `package.json`:

```json
{
  "publisher": "your-actual-publisher-id"
}
```

## Step 4: Publish to VS Code Marketplace

### First Time Publishing:

```bash
# Make sure you're logged in
vsce login your-publisher-id

# Publish (this will package and upload)
npm run publish

# Or directly:
vsce publish
```

### Publishing Updates:

```bash
# Patch version (0.1.0 → 0.1.1)
vsce publish patch

# Minor version (0.1.0 → 0.2.0)
vsce publish minor

# Major version (0.1.0 → 1.0.0)
vsce publish major

# Specific version
vsce publish 0.2.0
```

## Step 5: Verify Your Extension

After publishing (takes 5-10 minutes to appear):

1. Go to https://marketplace.visualstudio.com/
2. Search for "DevOrbit"
3. Verify:
   - [ ] Icon appears correctly
   - [ ] Description is accurate
   - [ ] Screenshots are visible (if added)
   - [ ] Install button works

## Step 6: Deploy Landing Page (GitHub Pages)

### A. Push to GitHub

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit - DevOrbit v0.1.0"

# Create GitHub repository
# Go to https://github.com/new
# Name it: devorbit

# Add remote and push
git remote add origin https://github.com/YOUR-USERNAME/devorbit.git
git branch -M main
git push -u origin main
```

### B. Enable GitHub Pages

1. Go to your repository on GitHub
2. Click "Settings" → "Pages"
3. Under "Source":
   - Branch: `main`
   - Folder: `/docs`
4. Click "Save"
5. Your site will be live at: `https://YOUR-USERNAME.github.io/devorbit/`

### C. Update Links

Update all `your-org` references in your files:

```bash
# Find all instances
grep -r "your-org" . --exclude-dir=node_modules --exclude-dir=.git

# Replace with your actual GitHub username
# Update in: README.md, package.json, docs/index.html, CHANGELOG.md
```

## Step 7: Post-Publishing Tasks

### Update Repository URLs

In `package.json`:
```json
{
  "repository": {
    "type": "git",
    "url": "https://github.com/YOUR-USERNAME/devorbit.git"
  },
  "bugs": {
    "url": "https://github.com/YOUR-USERNAME/devorbit/issues"
  },
  "homepage": "https://YOUR-USERNAME.github.io/devorbit/"
}
```

### Add Badges to README

```markdown
[![VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/v/YOUR-PUBLISHER.devorbit.svg)](https://marketplace.visualstudio.com/items?itemName=YOUR-PUBLISHER.devorbit)
[![Installs](https://img.shields.io/visual-studio-marketplace/i/YOUR-PUBLISHER.devorbit.svg)](https://marketplace.visualstudio.com/items?itemName=YOUR-PUBLISHER.devorbit)
[![Rating](https://img.shields.io/visual-studio-marketplace/r/YOUR-PUBLISHER.devorbit.svg)](https://marketplace.visualstudio.com/items?itemName=YOUR-PUBLISHER.devorbit)
```

### Create a Release on GitHub

```bash
# Tag the release
git tag v0.1.0
git push origin v0.1.0

# Or create release on GitHub:
# Go to: https://github.com/YOUR-USERNAME/devorbit/releases/new
# - Tag: v0.1.0
# - Title: DevOrbit v0.1.0 - Initial Release
# - Description: Copy from CHANGELOG.md
# - Attach: devorbit-0.1.0.vsix
```

## Distribution Options

### Option 1: VS Code Marketplace (Recommended)
- **Pros**: Official, discoverable, auto-updates
- **Cons**: Requires Microsoft account, review process
- **Best for**: Public distribution

### Option 2: GitHub Releases
- **Pros**: Easy, no approval needed
- **Cons**: Manual installation, no auto-updates
- **Best for**: Beta testing, private distribution

Users install via:
```bash
code --install-extension devorbit-0.1.0.vsix
```

### Option 3: Open VSX Registry (Alternative)
- **Pros**: Open source alternative to VS Code Marketplace
- **Cons**: Smaller audience
- **URL**: https://open-vsx.org/

```bash
# Install ovsx
npm install -g ovsx

# Publish
ovsx publish devorbit-0.1.0.vsix -p YOUR_ACCESS_TOKEN
```

## Troubleshooting

### "Publisher not found"
```bash
# Create publisher first
vsce create-publisher your-publisher-id
```

### "Personal Access Token is invalid"
- Make sure you selected "Marketplace (Manage)" scope
- Token might be expired - create a new one

### "Extension validation failed"
```bash
# Check for issues
vsce package --allow-star-activation

# Common issues:
# - Missing icon file
# - Invalid package.json
# - Missing README.md
```

### "Icon not showing"
- Verify `media/icon.png` exists and is 512x512
- Check `package.json` has correct icon path
- Rebuild: `npm run build && vsce package`

## Maintenance

### Updating Your Extension

1. Make changes to code
2. Update version in `package.json`
3. Update `CHANGELOG.md`
4. Build and test: `npm run build`
5. Publish: `vsce publish patch` (or minor/major)

### Monitoring

- **Marketplace Stats**: https://marketplace.visualstudio.com/manage/publishers/YOUR-PUBLISHER
- **GitHub Insights**: https://github.com/YOUR-USERNAME/devorbit/pulse
- **Issues**: https://github.com/YOUR-USERNAME/devorbit/issues

## Quick Reference

```bash
# Development
npm install          # Install dependencies
npm run build        # Build extension
npm run watch        # Watch mode for development
npm run lint         # Check code quality

# Testing
code --extensionDevelopmentPath=$PWD  # Test in VS Code

# Packaging
vsce package         # Create .vsix file
npm run package      # Same as above

# Publishing
vsce login <publisher>     # Login to marketplace
vsce publish              # Publish current version
vsce publish patch        # Bump patch and publish
vsce publish minor        # Bump minor and publish
vsce publish major        # Bump major and publish

# GitHub Pages
git push origin main      # Deploy landing page
```

## Checklist Before Publishing

- [ ] All features tested and working
- [ ] No console errors or warnings
- [ ] README.md is complete and accurate
- [ ] CHANGELOG.md is updated
- [ ] Icons are in place (icon.png, activity-bar-icon.svg)
- [ ] package.json has correct publisher ID
- [ ] Repository URLs are updated (no "your-org")
- [ ] Version number is correct
- [ ] .vscodeignore excludes unnecessary files
- [ ] Extension builds without errors
- [ ] Tested the packaged .vsix file

## Support & Resources

- **VS Code Extension API**: https://code.visualstudio.com/api
- **Publishing Guide**: https://code.visualstudio.com/api/working-with-extensions/publishing-extension
- **Marketplace Management**: https://marketplace.visualstudio.com/manage
- **Extension Guidelines**: https://code.visualstudio.com/api/references/extension-guidelines

---

**Ready to launch DevOrbit into orbit! 🛰️**

Need help? Check the [VS Code Extension Publishing Docs](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)
