# Testing Focus Mode

## Quick Test Steps

1. **Reload the Extension**
   - Press `F1` (or `Cmd+Shift+P` on Mac / `Ctrl+Shift+P` on Windows/Linux)
   - Type: "Reload Window"
   - Press Enter
   - Wait for VS Code to reload

2. **Look for the Focus Button**
   - Check the **bottom-right corner** of VS Code (status bar)
   - You should see: `$(watch) Focus`
   - If you don't see it, check the Output panel:
     - View → Output
     - Select "Dev Productivity Hub" from dropdown
     - Look for "Focus Mode Manager initialized"

3. **Start a Focus Session**
   - Click the `$(watch) Focus` button
   - Select "Start Focus (25min)"
   - The button should change to show a countdown: `$(watch) 25:00`

4. **Test Notifications**
   - Wait for the timer to count down (or set a custom 1-minute session for testing)
   - When complete, you should see:
     - A VS Code notification popup
     - The notification appears in the Notifications panel in the sidebar

5. **Create a Test Reminder**
   - Press `F1`
   - Type: "Dev Hub: Create Reminder"
   - Title: "Test Reminder"
   - Message: "This is a test"
   - Priority: High
   - Delay: 0 (immediate)
   - You should see the notification immediately!

## Expected Behavior

### Status Bar States
- **Idle**: `$(watch) Focus` (clickable)
- **Active**: `$(watch) 24:59` (countdown timer)
- **Paused**: `$(debug-pause) 15:30` (paused state)

### Notification Flow
1. **Work Session Complete**:
   - Title: "Focus Session Complete! 🎉"
   - Message: Shows stats (sessions today, total time)
   - Actions: "Start Break", "Start Another"

2. **Break Complete**:
   - Title: "Break Complete!"
   - Message: "Time to get back to work!"
   - Action: "Start Focus"

## Troubleshooting

### Focus button not visible?
```
1. Open Command Palette (F1)
2. Type: "Developer: Show Running Extensions"
3. Find "Dev Productivity Hub"
4. Check if it's running
5. If not, reload window
```

### No notifications appearing?
```
1. Check Notifications panel in sidebar
2. Open Output panel (View → Output)
3. Select "Dev Productivity Hub"
4. Look for error messages
```

### Timer not counting down?
```
1. Click the timer in status bar
2. Check if it's paused
3. Try stopping and starting again
```

## Manual Testing Checklist

- [ ] Status bar shows Focus button
- [ ] Clicking Focus button opens session picker
- [ ] Starting a session shows countdown
- [ ] Timer counts down every second
- [ ] Clicking timer during session shows pause/stop options
- [ ] Pausing session works
- [ ] Resuming session works
- [ ] Session completion shows notification
- [ ] Notification actions work (Start Break, Start Another)
- [ ] Creating custom reminder works
- [ ] Reminder appears in Notifications panel
- [ ] View Stats shows correct data

## Quick 1-Minute Test

For a fast test without waiting 25 minutes:

1. Click `$(watch) Focus`
2. Select "Custom Duration"
3. Enter: `1` (1 minute)
4. Watch the countdown
5. Wait for completion notification
6. Verify notification appears in panel

Done! ✅
