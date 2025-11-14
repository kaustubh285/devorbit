# DevOrbit Icon Instructions

## Converting SVG to PNG

The extension icon needs to be in PNG format (128x128 pixels minimum, 512x512 recommended).

### Option 1: Online Converter
1. Go to https://cloudconvert.com/svg-to-png or https://svgtopng.com/
2. Upload `media/devorbit-icon.svg`
3. Set dimensions to 512x512 pixels
4. Download and save as `media/icon.png`

### Option 2: Using Inkscape (Free)
1. Install Inkscape: https://inkscape.org/
2. Open `media/devorbit-icon.svg`
3. File → Export PNG Image
4. Set width/height to 512px
5. Export as `media/icon.png`

### Option 3: Using ImageMagick (Command Line)
```bash
# Install ImageMagick first
brew install imagemagick  # macOS
# or
sudo apt-get install imagemagick  # Linux

# Convert
convert -background none -resize 512x512 media/devorbit-icon.svg media/icon.png
```

### Option 4: Using Node.js (sharp)
```bash
npm install sharp
node -e "require('sharp')('media/devorbit-icon.svg').resize(512, 512).png().toFile('media/icon.png')"
```

## Icon Theme

The DevOrbit icon features:
- **Satellite**: Central element representing the hub of your productivity
- **Orbit Rings**: Three orbital paths showing different aspects of your workflow
- **Solar Panels**: Blue panels representing power and efficiency
- **Antenna**: Communication and connectivity
- **Orbiting Dots**: Three colored dots representing tasks, snippets, and notifications
- **Space Theme**: Dark background with stars
- **Color Palette**:
  - Primary Blue: #4a9eff (productivity, trust)
  - Purple: #7c3aed (creativity, focus)
  - Orange: #f59e0b (energy, notifications)
  - Dark Space: #0a0e27 (background)

## Activity Bar Icon

The `media/icons/activity-bar-icon.svg` is a simplified version for the VS Code activity bar. It's already in SVG format and will be used directly by VS Code.
