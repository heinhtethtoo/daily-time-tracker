# Phase 5 & 6 Testing Guide - Chrome DevTools

**Testing Date:** TBD
**Phases to Test:** Phase 5 (Performance) + Phase 6 (Enhanced Features)
**Dev Server:** http://localhost:3004

---

## 🎯 Testing Overview

### Phase 5 - Performance & Polish
- Memoization working correctly
- Skeleton loaders appearing
- Smooth animations
- No unnecessary re-renders

### Phase 6 - Enhanced Features
- Pomodoro countdown timer
- Activity notes saving/displaying
- Activity delete functionality
- Data export (JSON/CSV)

---

## 📋 Pre-Testing Checklist

### 1. Start Dev Server
```bash
cd /d/dailylife/daily-tracker
npm run dev
```
- ✅ Server running on port 3004
- ✅ No compilation errors in terminal
- ✅ Browser opens to http://localhost:3004

### 2. Open Chrome DevTools MCP
```bash
# In Claude Code, use MCP tools:
mcp__chrome-devtools__list_pages
mcp__chrome-devtools__navigate_page (url: "http://localhost:3004")
```

### 3. Clear Previous Data (Optional)
- Open browser DevTools → Application → Local Storage
- Delete `activities-storage` and `timer-storage` for fresh start
- Or test with existing data

---

## 🧪 Phase 5 Testing: Performance & Polish

### Test 1: Skeleton Loaders on Dashboard
**Expected:** Skeleton loaders should flash briefly on initial load

**Steps:**
1. Navigate to http://localhost:3004/dashboard
2. Hard refresh (Ctrl+Shift+R) or disable cache in DevTools
3. Watch for skeleton loaders

**Chrome DevTools Commands:**
```javascript
// Take snapshot immediately after navigation
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/dashboard")
mcp__chrome-devtools__take_snapshot()
```

**What to Check:**
- ✅ StreakCardSkeleton appears briefly
- ✅ FocusWidgetSkeleton appears briefly
- ✅ Components load smoothly after skeletons
- ✅ No flash of empty content

**Expected Result:**
- Skeleton → Actual content transition is smooth
- Loading states show for < 1 second

---

### Test 2: Memoization - No Unnecessary Re-renders
**Expected:** Components should NOT re-render when unrelated state changes

**Steps:**
1. Open browser DevTools → Console
2. Add React DevTools Profiler (if available)
3. Navigate to dashboard
4. Change theme in settings
5. Return to dashboard

**Chrome DevTools Commands:**
```javascript
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/dashboard")
// Wait for load
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/settings")
// Change theme
mcp__chrome-devtools__click(uid: "<theme-toggle-uid>")
// Return to dashboard
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/dashboard")
```

**What to Check:**
- ✅ Dashboard components should NOT recalculate when returning
- ✅ FocusWidget calculations only run when activities change
- ✅ WeeklyChart only recalculates when activities change

**How to Verify:**
- Check console for any calculation logs
- Components should render instantly (data is memoized)

---

### Test 3: Animation Performance
**Expected:** All animations should be smooth 60fps

**Steps:**
1. Navigate to dashboard
2. Watch circular progress animation in FocusWidget
3. Check WeeklyChart bar animations
4. Navigate between pages

**Chrome DevTools Commands:**
```javascript
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/dashboard")
mcp__chrome-devtools__take_screenshot()
// Wait 2 seconds for animations
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/insights")
mcp__chrome-devtools__take_screenshot()
```

**What to Check:**
- ✅ FocusWidget circle animates smoothly (1 second duration)
- ✅ WeeklyChart bars stagger nicely (0.05s delay each)
- ✅ No janky animations
- ✅ Page transitions are smooth

**Performance Metrics:**
- Animation duration: 0.3-1s (reduced from 1.5s+)
- No layout shifts during animation
- willChange CSS is applied

---

### Test 4: Insights Page Performance
**Expected:** Skeleton loaders + smooth renders

**Steps:**
1. Navigate to insights page
2. Watch for skeletons
3. Check component render

**Chrome DevTools Commands:**
```javascript
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/insights")
mcp__chrome-devtools__take_snapshot()
```

**What to Check:**
- ✅ WeeklyChartSkeleton appears
- ✅ FocusInsightsSkeleton appears
- ✅ Components load after skeletons
- ✅ No NaN or -Infinity values (already fixed in Phase 4)

---

## 🧪 Phase 6 Testing: Enhanced Features

### Test 5: Pomodoro Countdown Timer
**Expected:** Timer counts DOWN, switches modes, plays sound

**Steps:**
1. Navigate to timer page
2. Enable Pomodoro mode (toggle switch)
3. Select a category
4. Start timer
5. Watch countdown
6. (Optional) Wait 25 minutes for auto-switch

**Chrome DevTools Commands:**
```javascript
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/timer")
mcp__chrome-devtools__take_snapshot()

// Find Pomodoro toggle and click
mcp__chrome-devtools__click(uid: "<pomodoro-toggle-uid>")

// Find category button and click
mcp__chrome-devtools__click(uid: "<work-category-uid>")

// Take screenshot of running timer
mcp__chrome-devtools__take_screenshot()
```

**What to Check:**
- ✅ Toggle switch appears when timer is idle
- ✅ Toggle animates smoothly
- ✅ Timer shows "25:00" when started (counts DOWN)
- ✅ Shows "🍅 Work Session"
- ✅ Progress circle fills up (not empties)
- ✅ Session counter appears

**Advanced Test (Optional):**
- Wait for timer to complete (or manually trigger in code)
- Should hear beep sound
- Should switch to "☕ Break Time"
- Should show "5:00" for short break

**Settings Integration Test:**
1. Go to settings
2. Change Pomodoro work duration to 1 minute
3. Return to timer
4. Start Pomodoro
5. Verify it counts down from 1:00

---

### Test 6: Activity Notes Feature
**Expected:** Notes input appears, saves, displays in history

**Steps:**
1. Navigate to timer page
2. Select category and start timer
3. Stop timer (or wait a few seconds)
4. QuickSaveDialog should appear
5. Type notes in textarea
6. Save activity
7. Go to history page
8. Verify notes appear

**Chrome DevTools Commands:**
```javascript
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/timer")
mcp__chrome-devtools__take_snapshot()

// Select category
mcp__chrome-devtools__click(uid: "<learning-category-uid>")

// Wait a few seconds (simulate tracking)
// Stop timer
mcp__chrome-devtools__click(uid: "<stop-button-uid>")

// Take screenshot of dialog
mcp__chrome-devtools__take_screenshot()

// Fill notes
mcp__chrome-devtools__fill(uid: "<notes-textarea-uid>", value: "Learned React optimization patterns - useMemo and React.memo are powerful!")

// Save
mcp__chrome-devtools__click(uid: "<save-button-uid>")

// Navigate to history
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/history")
mcp__chrome-devtools__take_snapshot()
```

**What to Check in QuickSaveDialog:**
- ✅ Notes textarea appears
- ✅ Placeholder text: "What did you accomplish? Any thoughts?"
- ✅ Textarea has 3 rows
- ✅ Can type multiple lines
- ✅ Optional field (can save without notes)

**What to Check in History:**
- ✅ Activity shows in history list
- ✅ Notes appear below category name
- ✅ Notes are truncated with "line-clamp-2"
- ✅ Full notes visible (not cut off)

---

### Test 7: Activity Delete Functionality
**Expected:** Delete button appears on hover, confirmation, smooth removal

**Steps:**
1. Navigate to history page (should have activities)
2. Hover over an activity
3. Click delete button
4. Confirm deletion
5. Watch animation

**Chrome DevTools Commands:**
```javascript
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/history")
mcp__chrome-devtools__take_snapshot()

// Hover over activity to show delete button
mcp__chrome-devtools__hover(uid: "<activity-card-uid>")
mcp__chrome-devtools__take_screenshot()

// Click delete button
mcp__chrome-devtools__click(uid: "<delete-button-uid>")

// Confirm in browser dialog (manual step)
// Browser confirmation dialog will appear

// After deletion, take snapshot
mcp__chrome-devtools__take_snapshot()
```

**What to Check:**
- ✅ Delete button hidden by default
- ✅ Delete button appears on hover (trash icon)
- ✅ Button has red hover state
- ✅ Confirmation dialog: "Delete this activity? This cannot be undone."
- ✅ Activity fades out and slides left
- ✅ Activity removed from list
- ✅ Total count updates

**Edge Cases:**
- Delete last activity → "No activities found" message appears
- Delete from different days → correct day total updates

---

### Test 8: Data Export - JSON
**Expected:** JSON file downloads with correct data

**Steps:**
1. Navigate to settings page
2. Scroll to Export section
3. Check export stats
4. Click "Export" for JSON
5. Verify file downloads

**Chrome DevTools Commands:**
```javascript
mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/settings")
mcp__chrome-devtools__take_snapshot()

// Find Export section
// Take screenshot of stats
mcp__chrome-devtools__take_screenshot()

// Click JSON export button
mcp__chrome-devtools__click(uid: "<json-export-button-uid>")

// File should download (check browser downloads)
```

**What to Check:**
- ✅ Export stats show correct numbers:
  - Total activities count
  - Total hours (with .1 decimal)
  - Categories count
  - Date range (start - end)
- ✅ JSON export button shows loading state
- ✅ File downloads: `daily-tracker-export-2025-10-10.json`
- ✅ JSON file is valid (open in text editor)
- ✅ All fields present: id, category, startTime, endTime, description, etc.

**JSON Structure Check:**
```json
[
  {
    "id": 1728500000000,
    "category": "learning",
    "name": "learning",
    "color": "",
    "startTime": "2025-10-10T10:30:00.000Z",
    "endTime": "2025-10-10T11:00:00.000Z",
    "timestamp": 1728500000000,
    "inProgress": false,
    "durationInSeconds": 1800,
    "description": "Learned React optimization patterns"
  }
]
```

---

### Test 9: Data Export - CSV
**Expected:** CSV file downloads, opens in Excel/Sheets

**Steps:**
1. In settings page, Export section
2. Click "Export" for CSV
3. Verify file downloads
4. Open in text editor or Excel

**Chrome DevTools Commands:**
```javascript
// Should already be on settings page
mcp__chrome-devtools__click(uid: "<csv-export-button-uid>")

// File should download
```

**What to Check:**
- ✅ CSV export button shows loading state
- ✅ File downloads: `daily-tracker-export-2025-10-10.csv`
- ✅ CSV file is valid

**CSV Structure Check:**
```csv
Date,Start Time,End Time,Category,Duration (minutes),Notes,Pomodoro Sessions
2025-10-10,10:30:00,11:00:00,learning,30,"Learned React optimization patterns",0
2025-10-10,14:00:00,15:30:00,work,90,"Fixed bugs in timer component",2
```

**CSV Validation:**
- ✅ Headers correct
- ✅ Date format: YYYY-MM-DD
- ✅ Time format: HH:mm:ss
- ✅ Duration in minutes (not seconds)
- ✅ Notes are quoted if they contain commas
- ✅ Quotes in notes are escaped ("" for ")
- ✅ Opens correctly in Excel/Google Sheets

---

### Test 10: Empty State - No Activities
**Expected:** Proper empty states shown

**Steps:**
1. Clear all activities (localStorage or delete all)
2. Navigate to history page
3. Navigate to settings export section

**Chrome DevTools Commands:**
```javascript
// Execute in browser console first:
localStorage.removeItem('activities-storage');
location.reload();

mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/history")
mcp__chrome-devtools__take_snapshot()

mcp__chrome-devtools__navigate_page(url: "http://localhost:3004/settings")
mcp__chrome-devtools__take_snapshot()
```

**What to Check - History:**
- ✅ Shows "📝 No activities found"
- ✅ "Start tracking to see your history"

**What to Check - Export:**
- ✅ Shows database icon
- ✅ "No activities to export yet"
- ✅ "Start tracking to build your history"
- ✅ Export buttons hidden

---

## 🐛 Bug Checklist

### Phase 5 Issues to Watch For:
- ❌ Skeleton loaders not appearing
- ❌ Skeleton loaders staying too long (>2 seconds)
- ❌ Components recalculating when they shouldn't
- ❌ Janky animations (not smooth)
- ❌ Layout shifts during load
- ❌ NaN or -Infinity values (should be fixed already)

### Phase 6 Issues to Watch For:
- ❌ Pomodoro counting UP instead of DOWN
- ❌ Timer doesn't switch modes
- ❌ Sound doesn't play (check browser permissions)
- ❌ Notes not saving
- ❌ Notes not displaying in history
- ❌ Delete confirmation not appearing
- ❌ Delete animation broken
- ❌ Export buttons not working
- ❌ Downloaded files corrupted/empty
- ❌ CSV not opening in Excel

---

## 📸 Screenshots to Take

### Phase 5:
1. Dashboard with skeleton loaders
2. Dashboard after load (smooth transition)
3. Insights page with skeletons
4. Insights page after load
5. WeeklyChart animation (mid-animation)

### Phase 6:
6. Timer page - Pomodoro toggle OFF
7. Timer page - Pomodoro toggle ON
8. Timer running - countdown showing "24:35"
9. Timer showing "🍅 Work Session"
10. QuickSaveDialog with notes input
11. History page with activity showing notes
12. History page - delete button on hover
13. Settings - Export stats section
14. Settings - Empty state (no activities)

---

## ✅ Testing Completion Checklist

### Phase 5 Performance:
- [ ] Skeleton loaders appear on dashboard
- [ ] Skeleton loaders appear on insights
- [ ] Smooth transitions after load
- [ ] No unnecessary re-renders verified
- [ ] FocusWidget animation smooth
- [ ] WeeklyChart animations smooth
- [ ] Page navigation smooth
- [ ] No console errors

### Phase 6 Features:
- [ ] Pomodoro toggle appears
- [ ] Pomodoro toggle animates
- [ ] Timer counts DOWN (not up)
- [ ] Shows correct mode (🍅/☕)
- [ ] Progress circle works correctly
- [ ] Session counter appears
- [ ] (Optional) Sound plays on completion
- [ ] Notes textarea appears in dialog
- [ ] Notes save correctly
- [ ] Notes display in history
- [ ] Delete button shows on hover
- [ ] Delete confirmation works
- [ ] Delete animation smooth
- [ ] Activity removed from list
- [ ] Export stats accurate
- [ ] JSON export downloads
- [ ] JSON file valid
- [ ] CSV export downloads
- [ ] CSV file valid
- [ ] CSV opens in Excel
- [ ] Empty states work correctly

---

## 🚀 Post-Testing Actions

### If All Tests Pass:
1. Create test results document
2. Take final screenshots
3. Mark Phase 5 & 6 as fully verified
4. Ready for Phase 7 planning

### If Issues Found:
1. Document each bug with:
   - Description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshot/snapshot
2. Prioritize fixes
3. Fix bugs
4. Re-test

---

## 📝 Notes for Next Session

**Remember to:**
- Start dev server first
- Clear localStorage for fresh test (optional)
- Test with Chrome DevTools MCP
- Take screenshots at each step
- Document any bugs found
- Check browser console for errors
- Verify no TypeScript compilation errors

**Optional Advanced Tests:**
- Test with slow 3G network (DevTools)
- Test with CPU throttling (4x slowdown)
- Test on mobile viewport (375x667)
- Test with large dataset (100+ activities)
- Test export with special characters in notes
- Test Pomodoro with custom durations

**Dev Server Command:**
```bash
cd /d/dailylife/daily-tracker
npm run dev
```

**Server URL:** http://localhost:3004

---

## 🎯 Success Criteria

### Phase 5 Success:
- All skeleton loaders working
- Animations smooth at 60fps
- No unnecessary re-renders
- Components load in < 1 second

### Phase 6 Success:
- Pomodoro countdown works perfectly
- Notes save and display correctly
- Delete functionality works smoothly
- Both export formats download and work
- No bugs in any new features

**If all criteria met:** Phase 5 & 6 are production-ready! 🎉
