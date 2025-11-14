# Dev Productivity Hub - Quick Start Guide

## 🚀 Getting Started

After installing the extension, you should see the **Dev Productivity Hub** icon in the Activity Bar (left sidebar).

## 📋 Features Overview

### 1. **Todo List**
- Click the Dev Hub icon in the Activity Bar
- View your todos in the "Todo List" section
- Click the `+` icon to add new todos
- Check items to mark them complete

### 2. **Snippets**
- View saved code snippets in the "Snippets" section
- Click the `+` icon to add new snippets
- Click a snippet to insert it into your active editor

### 3. **Quick Links**
- View your quick links in the "Quick Links" section
- Click the `+` icon to add:
  - **URLs** - Open websites
  - **Files** - Open files in your workspace
  - **Commands** - Execute VS Code commands
- Click a link to open it

### 4. **Focus Mode (Pomodoro Timer)** ⏱️
**Where to find it:**
- Look for the **`$(watch) Focus`** button in the **bottom-right status bar**
- If you don't see it, try:
  1. Press `F1` or `Cmd/Ctrl+Shift+P`
  2. Type "Reload Window"
  3. Press Enter

**How to use:**
1. Click the `$(watch) Focus` button in the status bar
2. Choose an option:
   - **Start Focus (25min)** - Start a work session
   - **Short Break (5min)** - Take a short break
   - **Long Break (15min)** - Take a long break
   - **Custom Duration** - Set your own time
   - **View Stats** - See your focus statistics

**During a session:**
- The status bar shows the countdown timer
- Click the timer to pause/resume
- When complete, you'll get a notification with options to:
  - Start a break (after work session)
  - Start another focus session

### 5. **Notifications** 🔔
View all your notifications in the "Notifications" section:
- Focus session completions
- System reminders
- Future: Sentry errors, GitHub notifications

**Filter notifications:**
- Click the filter icon to show only specific sources
- Options: All, Sentry, GitHub, Focus, System

**Actions:**
- Click a notification to see details
- Dismiss individual notifications
- Clear all history

### 6. **Create Custom Reminders** ⏰

**Method 1: Command Palette**
1. Press `F1` or `Cmd/Ctrl+Shift+P`
2. Type "Dev Hub: Create Reminder"
3. Fill in:
   - Title (e.g., "Take a break")
   - Message (optional)
   - Priority (High/Medium/Low)
   - Delay in minutes (0 for immediate)

**Method 2: Notifications Panel**
1. Open Dev Productivity Hub in Activity Bar
2. Go to "Notifications" section
3. Click the bell icon (`+`) in the toolbar
4. Follow the same steps as above

**Examples:**
- **Immediate reminder**: Set delay to `0`
- **15-minute reminder**: Set delay to `15`
- **1-hour reminder**: Set delay to `60`

## 🎯 Common Workflows

### Start Your Work Day
1. Click `$(watch) Focus` in status bar
2. Start a 25-minute focus session
3. Work on your tasks
4. When the timer completes, take a 5-minute break
5. Repeat!

### Set a Reminder
1. Press `F1` → "Dev Hub: Create Reminder"
2. Title: "Standup meeting"
3. Delay: 30 (minutes)
4. Priority: High
5. You'll get a notification in 30 minutes!

### Quick Access to Resources
1. Add your frequently used links to Quick Links:
   - Project documentation URL
   - Important files
   - VS Code commands you use often
2. Click them anytime for instant access

## 🔧 Troubleshooting

### Focus Mode not showing?
1. Press `F1` → "Reload Window"
2. Check the bottom-right status bar for `$(watch) Focus`
3. If still not visible, check the Output panel (View → Output → Dev Productivity Hub)

### Extension not loading?
1. Press `F1` → "Developer: Show Running Extensions"
2. Look for "Dev Productivity Hub"
3. Check for any errors in the Output panel

## 📝 Tips

- **Keyboard shortcuts**: You can assign custom shortcuts to any command via File → Preferences → Keyboard Shortcuts
- **Focus stats**: Click the Focus button → "View Stats" to see your productivity metrics
- **Notification history**: All notifications are saved in the Notifications panel for later review
- **Priority matters**: High-priority notifications show immediately, medium/low are batched

## 🎨 Customization

Configure the extension via Settings (File → Preferences → Settings → Dev Productivity Hub):
- Enable/disable features
- Adjust notification batch intervals
- Configure focus mode defaults

Enjoy your productivity boost! 🚀
