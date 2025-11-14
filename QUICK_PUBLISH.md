# Quick Publish Reference 🚀

## TL;DR - Fastest Path to Publishing

### 1. Install VSCE
```bash
npm install -g @vscode/vsce
```

### 2. Get Personal Access Token
1. Go to https://dev.azure.com/
2. Profile → Personal access tokens → New Token
3. Scopes: **Marketplace (Manage)**
4. Copy token

### 3. Create Publisher & Login
```bash
vsce create-publisher YOUR-PUBLISHER-NAME
vsce login YOUR-PUBLISHER-NAME
# Paste your token
```

### 4. Update package.json
```json
{
  "publisher": "YOUR-PUBLISHER-NAME"
}
```

### 5. Publish!
```bash
npm run build
vsce publish
```

Done! Your extension will be live in 5-10 minutes at:
`https://marketplace.visualstudio.com/items?itemName=YOUR-PUBLISHER.devorbit`

---

## Using the Helper Script

```bash
./publish.sh
```

Choose from menu:
1. Test locally
2. Package only
3. Package and test
4. Publish (patch)
5. Publish (minor)
6. Publish (major)
7. Create GitHub release

---

## Common Commands

```bash
# Test
npm run build && code --extensionDevelopmentPath=$PWD

# Package
vsce package

# Publish updates
vsce publish patch    # 0.1.0 → 0.1.1
vsce publish minor    # 0.1.0 → 0.2.0
vsce publish major    # 0.1.0 → 1.0.0

# Install locally
code --install-extension devorbit-0.1.0.vsix
```

---

## GitHub Pages (Landing Page)

```bash
# Push to GitHub
git add .
git commit -m "Initial release"
git push origin main

# Enable Pages
# Go to: Settings → Pages → Source: main branch, /docs folder
```

Your site: `https://YOUR-USERNAME.github.io/devorbit/`

---

## Before Publishing Checklist

- [ ] `npm run build` works
- [ ] Extension tested in VS Code (F5)
- [ ] `publisher` field in package.json is correct
- [ ] README.md is complete
- [ ] CHANGELOG.md is updated
- [ ] Icons are in place
- [ ] No "your-org" placeholders remain

---

## Need Help?

See `PUBLISHING_GUIDE.md` for detailed instructions.
