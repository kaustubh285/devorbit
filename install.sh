#!/bin/bash

# DevOrbit Quick Install Script
# Usage: curl -fsSL https://raw.githubusercontent.com/YOUR-USERNAME/devorbit/main/install.sh | bash

set -e

echo "🛰️  DevOrbit Installer"
echo "====================="
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    echo "Install from: https://nodejs.org/"
    exit 1
fi

if ! command -v code &> /dev/null; then
    echo "❌ VS Code is not installed"
    echo "Install from: https://code.visualstudio.com/"
    exit 1
fi

echo "✓ Node.js found: $(node --version)"
echo "✓ VS Code found"
echo ""

# Clone repository
if [ -d "devorbit" ]; then
    echo "📁 devorbit directory already exists"
    read -p "Remove and re-clone? (y/n): " confirm
    if [ "$confirm" = "y" ]; then
        rm -rf devorbit
    else
        cd devorbit
        git pull
        cd ..
    fi
fi

if [ ! -d "devorbit" ]; then
    echo "📥 Cloning DevOrbit..."
    git clone https://github.com/YOUR-USERNAME/devorbit.git
fi

cd devorbit

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Build
echo ""
echo "🔨 Building extension..."
npm run build

# Ask installation preference
echo ""
echo "How would you like to run DevOrbit?"
echo "1) Development mode (press F5 in VS Code)"
echo "2) Install as extension (.vsix)"
echo ""
read -p "Enter choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
    echo ""
    echo "✓ Setup complete!"
    echo ""
    echo "To run DevOrbit:"
    echo "  1. Open the project: code ."
    echo "  2. Press F5 to launch Extension Development Host"
    echo ""
    code .
    
elif [ "$choice" = "2" ]; then
    echo ""
    echo "📦 Packaging extension..."
    
    # Check if vsce is installed
    if ! command -v vsce &> /dev/null; then
        echo "Installing vsce..."
        npm install -g @vscode/vsce
    fi
    
    vsce package
    
    echo ""
    echo "📥 Installing extension..."
    VSIX_FILE=$(ls devorbit-*.vsix | head -1)
    code --install-extension "$VSIX_FILE"
    
    echo ""
    echo "✓ DevOrbit installed!"
    echo ""
    echo "Restart VS Code to activate the extension."
    echo "Look for the 🛰️ icon in the activity bar!"
    
else
    echo ""
    echo "Invalid choice. Run the script again."
    exit 1
fi

echo ""
echo "🎉 Installation complete!"
echo ""
echo "Need help? Check out:"
echo "  - README.md"
echo "  - INSTALL_FROM_SOURCE.md"
echo "  - https://github.com/YOUR-USERNAME/devorbit"
