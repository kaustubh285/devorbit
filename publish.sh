#!/bin/bash

# DevOrbit Publishing Script
# This script helps you package and publish your extension

set -e  # Exit on error

echo "🛰️  DevOrbit Publishing Assistant"
echo "=================================="
echo ""

# Check if vsce is installed
if ! command -v vsce &> /dev/null; then
    echo "❌ vsce is not installed"
    echo "Install it with: npm install -g @vscode/vsce"
    exit 1
fi

echo "✓ vsce is installed"
echo ""

# Show current version
CURRENT_VERSION=$(node -p "require('./package.json').version")
echo "Current version: $CURRENT_VERSION"
echo ""

# Menu
echo "What would you like to do?"
echo "1) Test locally (build and open in VS Code)"
echo "2) Package only (create .vsix file)"
echo "3) Package and test .vsix"
echo "4) Publish to marketplace (patch version)"
echo "5) Publish to marketplace (minor version)"
echo "6) Publish to marketplace (major version)"
echo "7) Create GitHub release"
echo "8) Exit"
echo ""

read -p "Enter your choice (1-8): " choice

case $choice in
    1)
        echo ""
        echo "🔨 Building extension..."
        npm run build
        echo ""
        echo "✓ Build complete!"
        echo ""
        echo "Opening VS Code Extension Development Host..."
        code --extensionDevelopmentPath=$PWD
        ;;
    
    2)
        echo ""
        echo "📦 Packaging extension..."
        npm run build
        vsce package
        echo ""
        echo "✓ Package created: devorbit-$CURRENT_VERSION.vsix"
        ;;
    
    3)
        echo ""
        echo "📦 Packaging extension..."
        npm run build
        vsce package
        echo ""
        echo "✓ Package created: devorbit-$CURRENT_VERSION.vsix"
        echo ""
        echo "Installing package for testing..."
        code --install-extension devorbit-$CURRENT_VERSION.vsix
        echo ""
        echo "✓ Extension installed! Restart VS Code to test."
        echo ""
        read -p "Uninstall after testing? (y/n): " uninstall
        if [ "$uninstall" = "y" ]; then
            code --uninstall-extension devorbit.devorbit
            echo "✓ Extension uninstalled"
        fi
        ;;
    
    4)
        echo ""
        read -p "⚠️  This will publish a PATCH version. Continue? (y/n): " confirm
        if [ "$confirm" = "y" ]; then
            echo ""
            echo "🚀 Publishing patch version..."
            npm run build
            vsce publish patch
            echo ""
            echo "✓ Published successfully!"
            NEW_VERSION=$(node -p "require('./package.json').version")
            echo "New version: $NEW_VERSION"
            echo ""
            echo "Don't forget to:"
            echo "  1. Update CHANGELOG.md"
            echo "  2. Commit and push changes"
            echo "  3. Create a GitHub release"
        fi
        ;;
    
    5)
        echo ""
        read -p "⚠️  This will publish a MINOR version. Continue? (y/n): " confirm
        if [ "$confirm" = "y" ]; then
            echo ""
            echo "🚀 Publishing minor version..."
            npm run build
            vsce publish minor
            echo ""
            echo "✓ Published successfully!"
            NEW_VERSION=$(node -p "require('./package.json').version")
            echo "New version: $NEW_VERSION"
            echo ""
            echo "Don't forget to:"
            echo "  1. Update CHANGELOG.md"
            echo "  2. Commit and push changes"
            echo "  3. Create a GitHub release"
        fi
        ;;
    
    6)
        echo ""
        read -p "⚠️  This will publish a MAJOR version. Continue? (y/n): " confirm
        if [ "$confirm" = "y" ]; then
            echo ""
            echo "🚀 Publishing major version..."
            npm run build
            vsce publish major
            echo ""
            echo "✓ Published successfully!"
            NEW_VERSION=$(node -p "require('./package.json').version")
            echo "New version: $NEW_VERSION"
            echo ""
            echo "Don't forget to:"
            echo "  1. Update CHANGELOG.md"
            echo "  2. Commit and push changes"
            echo "  3. Create a GitHub release"
        fi
        ;;
    
    7)
        echo ""
        echo "📋 Creating GitHub release..."
        echo ""
        
        # Check if gh CLI is installed
        if ! command -v gh &> /dev/null; then
            echo "❌ GitHub CLI (gh) is not installed"
            echo "Install it from: https://cli.github.com/"
            echo ""
            echo "Or create release manually at:"
            echo "https://github.com/YOUR-USERNAME/devorbit/releases/new"
            exit 1
        fi
        
        # Package first
        npm run build
        vsce package
        
        # Create release
        echo "Creating release v$CURRENT_VERSION..."
        gh release create "v$CURRENT_VERSION" \
            --title "DevOrbit v$CURRENT_VERSION" \
            --notes-file CHANGELOG.md \
            devorbit-$CURRENT_VERSION.vsix
        
        echo ""
        echo "✓ GitHub release created!"
        ;;
    
    8)
        echo ""
        echo "👋 Goodbye!"
        exit 0
        ;;
    
    *)
        echo ""
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "✨ Done!"
