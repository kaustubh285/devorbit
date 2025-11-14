#!/bin/bash

# DevOrbit Icon Conversion Script
# This script converts the SVG icon to PNG format

echo "🛰️  DevOrbit Icon Converter"
echo "=========================="
echo ""

# Check if ImageMagick is installed
if command -v convert &> /dev/null; then
    echo "✓ ImageMagick found"
    echo "Converting SVG to PNG (512x512)..."
    convert -background none -resize 512x512 media/devorbit-icon.svg media/icon.png
    echo "✓ Icon created: media/icon.png"
    exit 0
fi

# Check if Inkscape is installed
if command -v inkscape &> /dev/null; then
    echo "✓ Inkscape found"
    echo "Converting SVG to PNG (512x512)..."
    inkscape media/devorbit-icon.svg --export-filename=media/icon.png --export-width=512 --export-height=512
    echo "✓ Icon created: media/icon.png"
    exit 0
fi

# Check if Node.js and sharp are available
if command -v node &> /dev/null; then
    echo "✓ Node.js found"
    echo "Checking for sharp package..."
    
    if node -e "require('sharp')" 2>/dev/null; then
        echo "✓ sharp package found"
        echo "Converting SVG to PNG (512x512)..."
        node -e "require('sharp')('media/devorbit-icon.svg').resize(512, 512).png().toFile('media/icon.png').then(() => console.log('✓ Icon created: media/icon.png'))"
        exit 0
    else
        echo "⚠ sharp package not found"
        echo "Install with: npm install sharp"
    fi
fi

# No converter found
echo "❌ No image converter found"
echo ""
echo "Please install one of the following:"
echo "  • ImageMagick: brew install imagemagick (macOS) or apt-get install imagemagick (Linux)"
echo "  • Inkscape: https://inkscape.org/"
echo "  • Node.js sharp: npm install sharp"
echo ""
echo "Or use an online converter:"
echo "  • https://cloudconvert.com/svg-to-png"
echo "  • https://svgtopng.com/"
echo ""
exit 1
