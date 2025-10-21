# 🏗️ Daily Time Tracker - Complete Architecture

> **Project**: Modern Daily Life Time Tracker
> **Version**: 2.0.0
> **Date**: October 2025
> **Status**: Architecture Design Phase

---

## 📋 Table of Contents

1. [Executive Summary](#executive-summary)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Data Architecture](#data-architecture)
5. [Component Architecture](#component-architecture)
6. [State Management](#state-management)
7. [Features Breakdown](#features-breakdown)
8. [UI/UX Design System](#uiux-design-system)
9. [Implementation Phases](#implementation-phases)
10. [Migration Strategy](#migration-strategy)

---

## 🎯 Executive Summary

### Project Goals
Transform the existing HTML/React time tracker into a modern, production-ready web application with:
- ✨ Modern tech stack (Next.js 14, TypeScript, Tailwind)
- 🎨 Beautiful, intuitive UI/UX
- 📱 Mobile-first responsive design
- 🚀 Performance optimizations
- 🔄 Advanced state management
- 💾 Robust data persistence
- 🎭 Smooth animations and transitions

### Core Features Retained
- ⏱️ Time tracking with categories
- 🍅 Pomodoro mode
- 📊 Analytics and summaries
- 📅 Historical data (weekly view)
- ⭐ Productivity ratings
- 💤 Idle detection
- 🔊 Audio/haptic feedback

### New Features Added
- 🌙 Dark mode
- 📤 Export data (CSV, JSON)
- 🎯 Goals & streaks
- 📈 Advanced analytics
- ⚡ Keyboard shortcuts
- 🔔 Custom notifications
- 📱 PWA capabilities

---

## 🛠️ Tech Stack

### Core Framework
```json
{
  "framework": "Next.js 14.2.x",
  "language": "TypeScript 5.x",
  "styling": "Tailwind CSS 3.4.x",
  "runtime": "Node.js 20.x"
}
```

### UI Libraries
```typescript
// Component Library
"@radix-ui/react-*"     // Headless UI primitives
"lucide-react"          // Icons (already in use)
"class-variance-authority" // Component variants
"clsx" & "tailwind-merge"  // Utility classes

// Animations
"framer-motion"         // Page transitions, micro-interactions
"@react-spring/web"     // Complex animations (optional)

// Charts & Visualizations
"recharts"              // Main charts library
"react-circular-progressbar" // Pomodoro timer ring
```

### State & Data Management
```typescript
// State Management
"zustand"               // Global state (lightweight)
"jotai"                 // Atomic state (alternative to Zustand)

// Data Persistence
"localforage"           // Enhanced localStorage with IndexedDB fallback
"date-fns"              // Date manipulation (better than moment.js)

// Forms & Validation
"react-hook-form"       // Form handling
"zod"                   // Schema validation
```

### Developer Experience
```typescript
// Development Tools
"eslint"                // Linting
"prettier"              // Code formatting
"husky"                 // Git hooks
"lint-staged"           // Pre-commit checks

// Testing (Optional Phase 2)
"vitest"                // Unit testing
"@testing-library/react" // Component testing
"playwright"            // E2E testing
```

### Build & Deployment
```typescript
// PWA
"next-pwa"              // Progressive Web App support
"workbox"               // Service worker management

// Analytics (Optional)
"@vercel/analytics"     // Performance monitoring
```

---

## 📁 Project Structure

```
daily-tracker/
├── 📄 Core Config Files
│   ├── next.config.js          # Next.js configuration
│   ├── tsconfig.json           # TypeScript config
│   ├── tailwind.config.ts      # Tailwind customization
│   ├── postcss.config.js       # PostCSS setup
│   └── .env.local              # Environment variables
│
├── 📂 public/                  # Static assets
│   ├── icons/                  # App icons (PWA)
│   ├── sounds/                 # Notification sounds
│   │   ├── pomodoro-complete.mp3
│   │   └── break-complete.mp3
│   └── manifest.json           # PWA manifest
│
├── 📂 src/
│   │
│   ├── 📂 app/                 # Next.js App Router
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page (dashboard)
│   │   ├── globals.css         # Global styles
│   │   │
│   │   ├── 📂 dashboard/       # Main dashboard route
│   │   │   └── page.tsx
│   │   │
│   │   ├── 📂 history/         # Historical data view
│   │   │   └── page.tsx
│   │   │
│   │   ├── 📂 analytics/       # Analytics page
│   │   │   └── page.tsx
│   │   │
│   │   ├── 📂 settings/        # Settings page
│   │   │   └── page.tsx
│   │   │
│   │   └── 📂 api/             # API routes (if needed)
│   │       └── export/
│   │           └── route.ts    # Export data endpoint
│   │
│   ├── 📂 components/          # React components
│   │   │
│   │   ├── 📂 ui/              # Base UI components (Radix-based)
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── card.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── select.tsx
│   │   │   ├── input.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── progress.tsx
│   │   │   └── toast.tsx
│   │   │
│   │   ├── 📂 timer/           # Timer-related components
│   │   │   ├── TimerDisplay.tsx
│   │   │   ├── TimerControls.tsx
│   │   │   ├── CategorySelector.tsx
│   │   │   ├── PomodoroToggle.tsx
│   │   │   ├── PomodoroProgress.tsx
│   │   │   └── QuickStats.tsx
│   │   │
│   │   ├── 📂 activities/      # Activity components
│   │   │   ├── ActivityList.tsx
│   │   │   ├── ActivityCard.tsx
│   │   │   ├── ActivityTimeline.tsx
│   │   │   ├── CompletionDialog.tsx
│   │   │   └── ActivityFilters.tsx
│   │   │
│   │   ├── 📂 analytics/       # Analytics components
│   │   │   ├── CategoryChart.tsx
│   │   │   ├── TimelineChart.tsx
│   │   │   ├── ProductivityHeatmap.tsx
│   │   │   ├── WeeklyOverview.tsx
│   │   │   └── StatsCard.tsx
│   │   │
│   │   ├── 📂 dialogs/         # Modal dialogs
│   │   │   ├── BreakSelectionDialog.tsx
│   │   │   ├── IdleDetectionDialog.tsx
│   │   │   ├── ResetConfirmDialog.tsx
│   │   │   └── ExportDialog.tsx
│   │   │
│   │   ├── 📂 layout/          # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Navigation.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Footer.tsx
│   │   │
│   │   └── 📂 providers/       # Context providers
│   │       ├── ThemeProvider.tsx
│   │       └── ToastProvider.tsx
│   │
│   ├── 📂 lib/                 # Utilities and helpers
│   │   ├── 📂 store/           # Zustand stores
│   │   │   ├── timerStore.ts
│   │   │   ├── activityStore.ts
│   │   │   ├── settingsStore.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── 📂 hooks/           # Custom React hooks
│   │   │   ├── useTimer.ts
│   │   │   ├── usePomodoro.ts
│   │   │   ├── useIdleDetection.ts
│   │   │   ├── useWakeLock.ts
│   │   │   ├── useAudio.ts
│   │   │   ├── useLocalStorage.ts
│   │   │   └── useKeyboardShortcuts.ts
│   │   │
│   │   ├── 📂 utils/           # Utility functions
│   │   │   ├── time.ts         # Time formatting helpers
│   │   │   ├── date.ts         # Date manipulation
│   │   │   ├── storage.ts      # LocalStorage/IndexedDB helpers
│   │   │   ├── export.ts       # Data export utilities
│   │   │   ├── audio.ts        # Audio playback
│   │   │   └── cn.ts           # classNames utility
│   │   │
│   │   └── 📂 validations/     # Zod schemas
│   │       ├── activity.ts
│   │       ├── timer.ts
│   │       └── settings.ts
│   │
│   ├── 📂 types/               # TypeScript types
│   │   ├── activity.ts
│   │   ├── category.ts
│   │   ├── timer.ts
│   │   ├── pomodoro.ts
│   │   └── index.ts
│   │
│   ├── 📂 constants/           # Application constants
│   │   ├── categories.ts       # Category definitions
│   │   ├── colors.ts           # Color palette
│   │   ├── sounds.ts           # Sound file paths
│   │   └── config.ts           # App configuration
│   │
│   └── 📂 styles/              # Additional styles
│       ├── animations.css      # Reusable animations
│       └── components.css      # Component-specific styles
│
├── 📂 progress/                # Development docs (existing)
└── 📄 Package files
    ├── package.json
    ├── package-lock.json
    └── README.md
```

---

## 🗄️ Data Architecture

### Type Definitions

```typescript
// src/types/category.ts
export interface Category {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  iconColor: string;
  icon?: string; // lucide-react icon name
}

// src/types/activity.ts
export interface Activity {
  id: string;
  category: string;
  name: string;
  description?: string;
  accomplishments?: string;

  // Timestamps
  startTime: Date;
  endTime?: Date;
  timestamp: number;

  // Duration
  durationInSeconds: number;

  // Metadata
  rating: number; // 1-5
  color: string;
  inProgress: boolean;

  // Pomodoro
  isPomodoroEnabled: boolean;
  pomodorosCompleted?: number;
  totalBreakTime?: number;

  // Computed
  dayOfWeek?: string;
  dateString?: string;
}

// src/types/timer.ts
export interface TimerState {
  isTracking: boolean;
  currentCategory: string | null;
  activityName: string;
  startTime: Date | null;
  elapsedTime: number;
}

// src/types/pomodoro.ts
export interface PomodoroState {
  enabled: boolean;
  mode: 'work' | 'break';
  count: number;
  breakDuration: number; // minutes
  workDuration: number; // default 25 minutes
  totalBreakTime: number; // seconds
  wakeLockActive: boolean;
}

// src/types/settings.ts
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  vibrationEnabled: boolean;
  pomodoroDefaults: {
    workDuration: number;
    shortBreak: number;
    longBreak: number;
  };
  idleDetection: {
    enabled: boolean;
    threshold: number; // minutes
  };
}

// src/types/statistics.ts
export interface DayStatistics {
  date: string;
  totalTime: number;
  activitiesCount: number;
  categoryBreakdown: CategorySummary[];
  averageRating: number;
  pomodorosCompleted: number;
}

export interface CategorySummary {
  category: string;
  name: string;
  color: string;
  totalSeconds: number;
  count: number;
  percentage: number;
}
```

### Data Storage Schema

```typescript
// LocalStorage/IndexedDB structure
{
  // Current activities (today)
  "timeTracker_activities": Activity[],

  // Archived activities by date
  "timeTracker_archive": {
    [dateString: string]: Activity[]
  },

  // User settings
  "timeTracker_settings": AppSettings,

  // Pomodoro state (persisted)
  "timeTracker_pomodoro": PomodoroState,

  // Timer state (for resume after refresh)
  "timeTracker_timer": TimerState,

  // Statistics cache
  "timeTracker_stats": {
    [dateString: string]: DayStatistics
  }
}
```

---

## 🧩 Component Architecture

### Component Hierarchy

```
App (layout.tsx)
│
├─ ThemeProvider
│  └─ ToastProvider
│     │
│     ├─ Header
│     │  ├─ Logo
│     │  ├─ CurrentTime
│     │  └─ ThemeToggle
│     │
│     ├─ Navigation/Tabs
│     │  ├─ DashboardTab
│     │  ├─ HistoryTab
│     │  ├─ AnalyticsTab
│     │  └─ SettingsTab
│     │
│     └─ MainContent (page.tsx)
│        │
│        ├─ Dashboard Page
│        │  ├─ TimerSection
│        │  │  ├─ TimerDisplay
│        │  │  │  ├─ CircularProgress (Pomodoro)
│        │  │  │  └─ TimeDisplay
│        │  │  ├─ CategorySelector
│        │  │  ├─ TimerControls
│        │  │  ├─ PomodoroToggle
│        │  │  └─ QuickStats
│        │  │
│        │  └─ ActivityList
│        │     └─ ActivityCard[] (expandable)
│        │
│        ├─ History Page
│        │  ├─ WeeklyOverview
│        │  ├─ DaySelector
│        │  └─ DayDetails
│        │     ├─ DayStats
│        │     ├─ CategoryBreakdown
│        │     └─ ActivityTimeline
│        │
│        ├─ Analytics Page
│        │  ├─ StatsSummary
│        │  ├─ CategoryChart (Pie/Bar)
│        │  ├─ TimelineChart
│        │  ├─ ProductivityHeatmap
│        │  └─ TrendAnalysis
│        │
│        └─ Settings Page
│           ├─ ThemeSettings
│           ├─ PomodoroSettings
│           ├─ NotificationSettings
│           └─ DataManagement
│              ├─ ExportButton
│              └─ ResetOptions
│
└─ Global Dialogs (Portal-based)
   ├─ CompletionDialog
   ├─ BreakSelectionDialog
   ├─ IdleDetectionDialog
   ├─ ResetConfirmDialog
   └─ ExportDialog
```

### Component Design Patterns

#### 1. Smart vs Presentational Components

```typescript
// Smart Component (connected to store)
// src/components/timer/TimerSection.tsx
export function TimerSection() {
  const { isTracking, elapsedTime } = useTimerStore();
  const { enabled: pomodoroEnabled } = usePomodoroStore();

  return (
    <div>
      <TimerDisplay time={elapsedTime} isTracking={isTracking} />
      <TimerControls />
      {pomodoroEnabled && <PomodoroProgress />}
    </div>
  );
}

// Presentational Component (pure UI)
// src/components/timer/TimerDisplay.tsx
interface TimerDisplayProps {
  time: number;
  isTracking: boolean;
}

export function TimerDisplay({ time, isTracking }: TimerDisplayProps) {
  const formatted = formatTime(time);

  return (
    <div className="text-center">
      <span className={cn("text-5xl font-bold", isTracking && "text-blue-600")}>
        {formatted}
      </span>
    </div>
  );
}
```

#### 2. Compound Components Pattern

```typescript
// src/components/activities/ActivityCard.tsx
export function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>{activity.name}</Card.Title>
        <Card.Badge category={activity.category} />
      </Card.Header>
      <Card.Body>
        <Card.Description>{activity.description}</Card.Description>
        <Card.Rating value={activity.rating} />
      </Card.Body>
      <Card.Footer>
        <Card.TimeRange start={activity.startTime} end={activity.endTime} />
        <Card.ExpandButton />
      </Card.Footer>
    </Card>
  );
}
```

---

## 🔄 State Management

### Zustand Store Architecture

```typescript
// src/lib/store/timerStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TimerStore {
  // State
  isTracking: boolean;
  currentCategory: string | null;
  activityName: string;
  startTime: Date | null;
  elapsedTime: number;

  // Actions
  startTimer: (category: string, name?: string) => void;
  stopTimer: () => void;
  updateElapsedTime: (seconds: number) => void;
  resetTimer: () => void;

  // Computed
  getFormattedTime: () => string;
}

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      // Initial state
      isTracking: false,
      currentCategory: null,
      activityName: '',
      startTime: null,
      elapsedTime: 0,

      // Actions
      startTimer: (category, name = '') => {
        set({
          isTracking: true,
          currentCategory: category,
          activityName: name,
          startTime: new Date(),
          elapsedTime: 0
        });
      },

      stopTimer: () => {
        set({
          isTracking: false,
          currentCategory: null,
          startTime: null,
          elapsedTime: 0
        });
      },

      updateElapsedTime: (seconds) => {
        set({ elapsedTime: seconds });
      },

      resetTimer: () => {
        set({
          isTracking: false,
          currentCategory: null,
          activityName: '',
          startTime: null,
          elapsedTime: 0
        });
      },

      // Computed
      getFormattedTime: () => {
        const { elapsedTime } = get();
        return formatTime(elapsedTime);
      }
    }),
    {
      name: 'timer-storage',
      partialize: (state) => ({
        isTracking: state.isTracking,
        currentCategory: state.currentCategory,
        startTime: state.startTime
      })
    }
  )
);
```

```typescript
// src/lib/store/activityStore.ts
interface ActivityStore {
  // State
  activities: Activity[];
  archivedActivities: Record<string, Activity[]>;

  // Actions
  addActivity: (activity: Activity) => void;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  archiveDay: (dateString: string) => void;
  deleteDay: (dateString: string) => void;
  resetAllActivities: () => void;

  // Selectors
  getTodayActivities: () => Activity[];
  getActivityById: (id: string) => Activity | undefined;
  getActivitiesByDate: (dateString: string) => Activity[];
  getCategorySummary: () => CategorySummary[];
}

export const useActivityStore = create<ActivityStore>()(
  persist(
    (set, get) => ({
      activities: [],
      archivedActivities: {},

      // ... actions implementation
    }),
    {
      name: 'activity-storage'
    }
  )
);
```

### Custom Hooks

```typescript
// src/lib/hooks/useTimer.ts
export function useTimer() {
  const { isTracking, startTime, elapsedTime, updateElapsedTime } = useTimerStore();

  useEffect(() => {
    if (!isTracking || !startTime) return;

    const interval = setInterval(() => {
      const now = new Date();
      const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      updateElapsedTime(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [isTracking, startTime, updateElapsedTime]);

  return { elapsedTime, isTracking };
}

// src/lib/hooks/usePomodoro.ts
export function usePomodoro() {
  const { enabled, mode, workDuration, breakDuration } = usePomodoroStore();
  const { elapsedTime } = useTimer();
  const { playSound } = useAudio();

  useEffect(() => {
    if (!enabled) return;

    const targetDuration = mode === 'work' ? workDuration * 60 : breakDuration * 60;

    if (elapsedTime >= targetDuration) {
      playSound(mode === 'work' ? 'work-complete' : 'break-complete');
      // Handle mode switch logic
    }
  }, [enabled, mode, elapsedTime, workDuration, breakDuration]);

  const progress = (elapsedTime / (mode === 'work' ? workDuration * 60 : breakDuration * 60)) * 100;
  const remaining = (mode === 'work' ? workDuration * 60 : breakDuration * 60) - elapsedTime;

  return { progress, remaining, mode };
}
```

---

## ✨ Features Breakdown

### Phase 1: Core Features (MVP)

#### 1.1 Timer System
- [x] Start/Stop functionality
- [x] Category selection (8 categories)
- [x] Real-time elapsed time display
- [x] Auto-save state on page refresh
- [x] Activity name input

#### 1.2 Pomodoro Mode
- [x] Toggle Pomodoro on/off
- [x] 25-minute work sessions
- [x] Customizable break durations (5/15/30 min)
- [x] Progress indicator (circular/bar)
- [x] Audio notifications
- [x] Wake Lock API integration

#### 1.3 Activity Management
- [x] Activity list (today's activities)
- [x] Expandable activity cards
- [x] Completion dialog with rating
- [x] Description & accomplishments fields
- [x] Timestamp tracking

#### 1.4 Data Persistence
- [x] LocalStorage for current activities
- [x] Archive system for past days
- [x] Reset day functionality
- [x] Delete day functionality

### Phase 2: Enhanced Features

#### 2.1 Analytics & Insights
- [ ] Daily summary with charts
- [ ] Category breakdown (pie chart)
- [ ] Timeline visualization
- [ ] Weekly/monthly aggregates
- [ ] Productivity trends
- [ ] Best performing times

#### 2.2 UI/UX Improvements
- [ ] Dark mode toggle
- [ ] Smooth page transitions (Framer Motion)
- [ ] Micro-interactions (button hover, card expand)
- [ ] Responsive mobile design
- [ ] Keyboard shortcuts
- [ ] Toast notifications

#### 2.3 Advanced Timer Features
- [ ] Idle detection improvements
- [ ] Custom work/break durations
- [ ] Long break after 4 pomodoros
- [ ] Session goals
- [ ] Pause/resume functionality

### Phase 3: Power Features

#### 3.1 Data Export
- [ ] Export to CSV
- [ ] Export to JSON
- [ ] PDF reports
- [ ] Date range selection

#### 3.2 Gamification
- [ ] Daily streaks
- [ ] Achievement badges
- [ ] Productivity score
- [ ] Weekly challenges

#### 3.3 Integrations (Future)
- [ ] Calendar sync (Google/Outlook)
- [ ] Notion integration
- [ ] Slack status updates

---

## 🎨 UI/UX Design System

### Color Palette

```typescript
// src/constants/colors.ts
export const colors = {
  // Brand colors
  primary: {
    50: '#EEF2FF',
    100: '#E0E7FF',
    500: '#6366F1',
    600: '#4F46E5',
    700: '#4338CA',
  },

  // Category colors (existing + enhanced)
  categories: {
    work: {
      main: '#4F46E5',
      light: '#EEF2FF',
      accent: '#4338CA',
    },
    personal: {
      main: '#10B981',
      light: '#ECFDF5',
      accent: '#047857',
    },
    learning: {
      main: '#F59E0B',
      light: '#FFFBEB',
      accent: '#B45309',
    },
    spiritual: {
      main: '#8B5CF6',
      light: '#F5F3FF',
      accent: '#6D28D9',
    },
    business: {
      main: '#EF4444',
      light: '#FEF2F2',
      accent: '#B91C1C',
    },
    health: {
      main: '#EC4899',
      light: '#FDF2F8',
      accent: '#BE185D',
    },
    planning: {
      main: '#06B6D4',
      light: '#ECFEFF',
      accent: '#0E7490',
    },
    break: {
      main: '#6B7280',
      light: '#F3F4F6',
      accent: '#4B5563',
    },
  },

  // Semantic colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
};
```

### Typography System

```css
/* src/app/globals.css */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

:root {
  /* Font families */
  --font-display: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: ui-monospace, 'SF Mono', Monaco, monospace;

  /* Font sizes */
  --text-xs: 0.75rem;    /* 12px */
  --text-sm: 0.875rem;   /* 14px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.125rem;   /* 18px */
  --text-xl: 1.25rem;    /* 20px */
  --text-2xl: 1.5rem;    /* 24px */
  --text-3xl: 1.875rem;  /* 30px */
  --text-4xl: 2.25rem;   /* 36px */
  --text-5xl: 3rem;      /* 48px - timer display */

  /* Font weights */
  --font-light: 300;
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
  --font-extrabold: 800;
}
```

### Spacing & Layout

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      spacing: {
        xs: '0.5rem',   // 8px
        sm: '0.75rem',  // 12px
        md: '1rem',     // 16px
        lg: '1.5rem',   // 24px
        xl: '2rem',     // 32px
        '2xl': '3rem',  // 48px
        '3xl': '4rem',  // 64px
      },
      borderRadius: {
        sm: '0.375rem',  // 6px
        md: '0.5rem',    // 8px
        lg: '0.75rem',   // 12px
        xl: '1rem',      // 16px
        '2xl': '1.5rem', // 24px
      },
    },
  },
};
```

### Animation Tokens

```css
/* src/styles/animations.css */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Utility classes */
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

.animate-slide-up {
  animation: slideUp 0.4s ease-out;
}
```

---

## 📅 Implementation Phases

### Phase 1: Foundation (Week 1-2)
**Goal**: Set up project structure and core infrastructure

**Tasks**:
1. ✅ Initialize Next.js 14 project with TypeScript
2. ✅ Install and configure dependencies
3. ✅ Set up folder structure
4. ✅ Create type definitions
5. ✅ Configure Tailwind + base styles
6. ✅ Set up Zustand stores (basic)
7. ✅ Create base UI components (Button, Card, Dialog)

**Deliverables**:
- Working Next.js app
- Configured build system
- Base component library
- Type system in place

---

### Phase 2: Timer System (Week 3)
**Goal**: Rebuild core timer functionality

**Tasks**:
1. Create timer store with persistence
2. Build TimerDisplay component
3. Build CategorySelector
4. Implement start/stop logic
5. Add activity name input
6. Connect to activity store

**Deliverables**:
- Functional timer
- Category selection
- Real-time updates
- LocalStorage persistence

---

### Phase 3: Pomodoro Mode (Week 4)
**Goal**: Implement Pomodoro functionality

**Tasks**:
1. Create Pomodoro store
2. Build PomodoroToggle component
3. Build CircularProgress component
4. Implement work/break logic
5. Add audio notifications
6. Integrate Wake Lock API
7. Build BreakSelectionDialog

**Deliverables**:
- Working Pomodoro mode
- Audio/haptic feedback
- Break selection UI
- Session tracking

---

### Phase 4: Activity Management (Week 5)
**Goal**: Build activity tracking system

**Tasks**:
1. Create ActivityList component
2. Build ActivityCard (expandable)
3. Build CompletionDialog
4. Implement rating system
5. Add idle detection
6. Build IdleDetectionDialog

**Deliverables**:
- Activity list view
- Completion workflow
- Idle detection
- Star ratings

---

### Phase 5: Data & Analytics (Week 6-7)
**Goal**: Historical data and insights

**Tasks**:
1. Build History page structure
2. Implement archive system
3. Create WeeklyOverview component
4. Build DayDetails view
5. Add category breakdown charts (Recharts)
6. Build timeline visualization
7. Implement reset/delete functionality

**Deliverables**:
- Weekly view
- Historical data browsing
- Category charts
- Timeline view
- Data management UI

---

### Phase 6: Polish & Enhancement (Week 8)
**Goal**: UI/UX refinement

**Tasks**:
1. Implement dark mode
2. Add Framer Motion animations
3. Build Settings page
4. Add keyboard shortcuts
5. Implement toast notifications
6. Mobile responsiveness
7. Accessibility improvements

**Deliverables**:
- Dark mode toggle
- Smooth animations
- Settings UI
- Keyboard navigation
- Mobile-optimized

---

### Phase 7: Advanced Features (Week 9-10)
**Goal**: Export and gamification

**Tasks**:
1. Build export functionality (CSV/JSON)
2. Add PDF report generation
3. Implement streak tracking
4. Create achievement system
5. Build productivity insights
6. Add custom notifications
7. PWA setup (optional)

**Deliverables**:
- Data export
- Gamification features
- Advanced analytics
- PWA capabilities

---

## 🔄 Migration Strategy

### Data Migration Plan

```typescript
// src/lib/utils/migration.ts

/**
 * Migrate data from old localStorage format to new structure
 */
export function migrateOldData() {
  try {
    // 1. Check for old data
    const oldActivities = localStorage.getItem('timeTrackerActivities');
    const oldArchived = localStorage.getItem('timeTrackerArchivedActivities');

    if (!oldActivities) {
      console.log('No old data found');
      return;
    }

    // 2. Parse old data
    const activities = JSON.parse(oldActivities);
    const archived = JSON.parse(oldArchived || '{}');

    // 3. Transform to new format
    const transformed = activities.map((activity: any) => ({
      ...activity,
      id: activity.id || Date.now().toString(),
      startTime: new Date(activity.startTime),
      endTime: activity.endTime ? new Date(activity.endTime) : undefined,
      rating: activity.rating || 3,
      isPomodoroEnabled: activity.isPomodoroEnabled || false,
    }));

    // 4. Save to new structure
    useActivityStore.getState().activities = transformed;
    useActivityStore.getState().archivedActivities = archived;

    // 5. Backup old data
    localStorage.setItem('timeTrackerActivities_backup', oldActivities);
    localStorage.setItem('timeTrackerArchivedActivities_backup', oldArchived || '{}');

    console.log('✅ Migration successful!');
    return true;
  } catch (error) {
    console.error('❌ Migration failed:', error);
    return false;
  }
}
```

### Migration Checklist

- [ ] Create backup of current localStorage data
- [ ] Test migration script on sample data
- [ ] Run migration on app startup (first load)
- [ ] Verify data integrity after migration
- [ ] Keep backup for rollback
- [ ] Show migration success message to user

---

## 📊 Success Metrics

### Performance Goals
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Lighthouse Score: 90+
- Bundle size: < 200KB (gzipped)

### User Experience Goals
- Mobile usability score: 95+
- WCAG AA compliance
- 60fps animations
- Zero layout shifts

### Feature Completeness
- 100% feature parity with original
- All Phase 1-2 features implemented
- Comprehensive test coverage (future)

---

## 🚀 Getting Started

### Installation Steps

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Open browser
http://localhost:3000

# 4. Run migration (if needed)
# Migration runs automatically on first load
```

### Development Workflow

```bash
# Start dev server with turbo
npm run dev

# Build for production
npm run build

# Run linting
npm run lint

# Format code
npm run format

# Type checking
npm run type-check
```

---

## 📝 Notes & Considerations

### Design Decisions

1. **Zustand over Redux**: Simpler API, smaller bundle, better TypeScript support
2. **Recharts over Chart.js**: Better React integration, declarative API
3. **LocalStorage + IndexedDB**: Hybrid approach for reliability and performance
4. **Radix UI**: Headless, accessible, fully customizable
5. **Framer Motion**: Industry standard for React animations

### Potential Challenges

1. **Timer accuracy**: System sleep/background tabs affect setInterval
   - Solution: Use system time comparison instead of interval counting

2. **Data migration**: Converting old localStorage format
   - Solution: Migration script with backup mechanism

3. **Mobile notifications**: Browser permission challenges
   - Solution: Graceful degradation with fallbacks

4. **Wake Lock API**: Not supported in all browsers
   - Solution: Feature detection and fallback

---

## 🎯 Next Steps

After reviewing this architecture:

1. **Approve architecture** → Proceed to implementation
2. **Request changes** → Iterate on design
3. **Start Phase 1** → Set up foundation
4. **Discuss specifics** → Deep dive into any section

---

**Ready to build?** Let's transform this into a beautiful, modern web app! 🚀

---

*Architecture Version: 1.0*
*Last Updated: October 2025*
*Status: Ready for Implementation*
