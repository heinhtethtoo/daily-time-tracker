# 🧪 Testing Guide

## Quick Start

### 1. Start the Development Server

The server is already running! 🎉

```bash
# Server info
URL: http://localhost:3002
Network: http://100.64.100.6:3002
Status: ✅ Running
```

### 2. Access the Test Page

Open your browser and go to:

```
http://localhost:3002/test
```

---

## 🎯 What to Test

### 1. Audio System (Spiritual Tones)

**Location**: Top-left card "Audio Utilities"

**Tests**:
- ✅ Click **"Play 432Hz (Healing)"** - Should hear a smooth sine wave tone
- ✅ Click **"Play 528Hz (Transformation)"** - Slightly higher pitch
- ✅ Click **"Work Complete Sound 🍅"** - Pomodoro work session complete
- ✅ Click **"Break Complete Sound ☕"** - Break complete (lower pitch)
- ✅ Click **"Achievement Sound 🎉"** - Ascending sequence of 3 tones

**What to Look For**:
- Smooth fade in/out (no clicking sounds)
- Volume is comfortable (not too loud)
- On mobile: Should vibrate when tones play
- Console: Check for any audio errors

**Troubleshooting**:
- If no sound: Check browser audio permissions
- If error in console: Audio Context needs user interaction (click first)

---

### 2. Time Formatting

**Location**: Top-right card "Time Formatting"

**Tests**:
- ✅ Check **formatTime** display: Should show "01:01:05" (HH:MM:SS)
- ✅ Check **formatTimeCompact**: Should show "1h 1m"
- ✅ Check **formatTimeHumanReadable**: Full text description
- ✅ Check **getCurrentDay**: Should show correct day (e.g., "Saturday")
- ✅ Check **getCurrentDate**: Full date
- ✅ Check **getRelativeTime**: Should show "2 hours ago"
- ✅ Click **"Add 1 Minute"** - All formats should update

**What to Look For**:
- Correct padding (e.g., "01" not "1")
- Proper grammar (1 hour vs 2 hours)
- Date updates instantly

---

### 3. Wake Lock API

**Location**: Bottom-left card "Wake Lock API"

**Tests**:
- ✅ Check **Supported** status
  - ✅ On desktop Chrome/Edge: Should show "✅ Yes"
  - ❌ On Firefox/Safari: May show "❌ No" (not all browsers support it)
- ✅ Click **"Request Wake Lock"**
  - Status should change to "🔒 Active"
  - Screen should NOT sleep/dim
- ✅ Click **"Release Wake Lock"**
  - Status should change to "🔓 Inactive"

**What to Look For**:
- Button disabled states work correctly
- Console: Check for wake lock errors
- Try minimizing/maximizing browser - wake lock should re-request

**Use Case**:
This prevents your screen from sleeping during a 25-minute Pomodoro session!

---

### 4. Idle Detection

**Location**: Bottom-right card "Idle Detection"

**Tests**:
- ✅ Check initial status: Should show "👀 Active"
- ✅ **STOP moving your mouse for 1 minute**
  - Idle Time should increment (0 min → 1 min)
  - Status should change to "💤 Idle"
  - **Idle Dialog should auto-appear!**
- ✅ Click **"Reset Idle Timer"**
  - Idle time should reset to 0
  - Status back to "👀 Active"
- ✅ Click **"Show Idle Dialog"** - Manually trigger dialog

**What to Look For**:
- Idle detection works with keyboard/mouse/touch events
- Dialog appears exactly at 1 minute threshold
- Moving mouse/typing resets the timer

**Use Case**:
Alerts you if you've been inactive while timer is running - prevents forgetting to stop the timer!

---

### 5. Dialog Components

**Location**: Bottom card "Dialog Components"

#### A. Break Selection Dialog

**Test**:
- ✅ Click **"Break Selection Dialog"** button
- Dialog should appear with:
  - Coffee icon
  - "Good Job! 👏 Time for a Break!" message
  - Current stats (Total time tracked, Pomodoros completed)
  - 4 break options:
    - **5** (Short Break)
    - **15** (Long Break)
    - **30 Minute Extended Break** (purple button)
    - **Skip Break & Continue Working** (gray button)

**What to Test**:
- ✅ Click **5** - Should close dialog and log "Selected 5 minute break" in console
- ✅ Click **15** - Should select 15-minute break
- ✅ Click purple button - 30-minute break
- ✅ Click gray button - Skip break (0 minutes)
- ✅ Press **ESC** key - Should close dialog

**What to Look For**:
- Dialog centered on screen
- Stats display correctly
- Smooth open/close animation
- Keyboard accessible (ESC to close)

---

#### B. Idle Detection Dialog

**Test**:
- ✅ Click **"Idle Detection Dialog"** button
- Dialog should show:
  - Yellow warning icon
  - "Are you still there?" message
  - Idle time: "X minutes"
  - Activity name: "Test Activity"
  - Two buttons:
    - **Yes, keep tracking** (blue)
    - **Stop and complete this activity** (gray)

**What to Test**:
- ✅ Click **"Yes, keep tracking"** - Should close dialog
- ✅ Click **"Stop and complete"** - Should close and log action

**What to Look For**:
- Idle time displays correctly
- Activity name shows properly
- Buttons work as expected

---

#### C. Completion Dialog

**Test**:
- ✅ Click **"Completion Dialog"** button
- Dialog should show:
  - Title: "Completed 01:01:05 of Test Category"
  - 4 input fields:
    1. **Activity Name** (text input)
    2. **What did you work on?** (textarea)
    3. **What did you accomplish?** (textarea)
    4. **Star rating** (1-5 stars)
  - Submit button: "Complete Activity"

**What to Test**:
- ✅ Type in Activity Name field
- ✅ Type description
- ✅ Type accomplishments
- ✅ Click stars to rate (1-5)
  - Stars should fill with yellow color
  - Can change rating by clicking different star
- ✅ Click **"Complete Activity"** button
  - Should log all data in console
  - Should close dialog
  - Form should reset
- ✅ Click X button (top-right) - Should cancel and close

**What to Look For**:
- All inputs work smoothly
- Star rating interactive (hover state would be nice)
- Form validation (if any)
- Data logged correctly in console

---

## 🐛 Common Issues & Solutions

### Issue: No Sound Playing

**Solution**:
1. Check browser audio is not muted
2. Click anywhere on page first (browser audio policy)
3. Check browser console for errors
4. Try in Chrome/Edge (better Web Audio API support)

---

### Issue: Wake Lock Not Supported

**Solution**:
- This is normal for Firefox/Safari
- Use Chrome or Edge for testing
- Feature degrades gracefully (won't break app)

---

### Issue: Idle Detection Not Triggering

**Solution**:
1. Make sure you're **completely still** (no mouse/keyboard)
2. Wait full 60 seconds
3. Check console for errors
4. Try refreshing page

---

### Issue: Dialogs Not Opening

**Solution**:
1. Check browser console for errors
2. Verify Radix UI Dialog component exists
3. Try refreshing page
4. Check network tab for failed imports

---

## 📊 Console Testing

Open browser DevTools (F12) and check console for:

### Expected Logs:

```javascript
// When clicking audio buttons
"Playing spiritual tone..."

// When idle detected
"User idle for 1 minutes"

// When selecting break
"Selected 5 minute break"

// When completing activity
"Activity completed: {
  activityName: '...',
  description: '...',
  accomplishments: '...',
  rating: 4
}"
```

### Error Checks:

Look for these potential errors:
- ❌ Module import errors
- ❌ TypeScript type errors
- ❌ React hook errors
- ❌ Audio context errors

---

## ✅ Success Criteria

After testing, you should have:

- [x] Heard all 5 audio sounds
- [x] Seen all time formats update
- [x] Tested wake lock (if supported)
- [x] Triggered idle detection
- [x] Tested all 3 dialogs
- [x] No errors in console
- [x] All buttons work
- [x] Smooth animations

---

## 🎬 Next Steps After Testing

Once everything works:

1. **Integration**: Integrate these features into main dashboard
2. **Timer Component**: Build actual Pomodoro timer UI
3. **Activity List**: Connect to activities store
4. **Polish**: Add animations, transitions, loading states

---

## 📱 Mobile Testing

If testing on mobile:

1. Access via Network URL: `http://100.64.100.6:3002/test`
2. Test vibration feedback (tap audio buttons)
3. Test touch events for idle detection
4. Test portrait/landscape modes
5. Test dialog responsiveness

---

## 🎯 Performance Checklist

- [ ] No memory leaks (check DevTools Memory tab)
- [ ] Audio context properly released
- [ ] Event listeners cleaned up on unmount
- [ ] Wake lock released on page close
- [ ] Idle detection intervals cleared

---

**Happy Testing! 🚀**

If everything works, we're ready for Phase 2: Integration! 💪
