#!/bin/bash

echo "🧹 DevOrbit Clean Restart"
echo "========================"
echo ""

# Stop any running VS Code instances
echo "1. Stopping VS Code processes..."
pkill -f "Code.*extensionHost" || true

# Clean build
echo ""
echo "2. Cleaning build artifacts..."
rm -rf dist/
rm -rf out/
rm -rf node_modules/.cache/

# Rebuild
echo ""
echo "3. Building extension..."
npm run build

echo ""
echo "✅ Clean restart complete!"
echo ""
echo "Now:"
echo "1. Close ALL VS Code windows"
echo "2. Open this project in VS Code"
echo "3. Press F5 to start Extension Development Host"
echo "4. Check Debug Console for log messages"
