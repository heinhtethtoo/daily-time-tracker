import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  // User preferences
  dailyGoalHours: number;
  pomodoroWorkDuration: number; // minutes
  pomodoroBreakDuration: number; // minutes
  pomodoroLongBreakDuration: number; // minutes
  pomodoroSessionsBeforeLongBreak: number;
  enableNotifications: boolean;
  enableSounds: boolean;
  theme: 'light' | 'dark' | 'system';

  // Display preferences
  showWeeklyGoals: boolean;
  showStreakReminders: boolean;
  showAchievementNotifications: boolean;
  defaultView: 'dashboard' | 'timer' | 'insights' | 'history';

  // Advanced settings
  idleDetectionMinutes: number;
  autoArchiveAfterDays: number;

  // Actions
  setDailyGoalHours: (hours: number) => void;
  setPomodoroWorkDuration: (minutes: number) => void;
  setPomodoroBreakDuration: (minutes: number) => void;
  setPomodoroLongBreakDuration: (minutes: number) => void;
  setPomodoroSessionsBeforeLongBreak: (sessions: number) => void;
  setEnableNotifications: (enabled: boolean) => void;
  setEnableSounds: (enabled: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setShowWeeklyGoals: (show: boolean) => void;
  setShowStreakReminders: (show: boolean) => void;
  setShowAchievementNotifications: (show: boolean) => void;
  setDefaultView: (view: 'dashboard' | 'timer' | 'insights' | 'history') => void;
  setIdleDetectionMinutes: (minutes: number) => void;
  setAutoArchiveAfterDays: (days: number) => void;
  resetToDefaults: () => void;
}

const DEFAULT_SETTINGS = {
  dailyGoalHours: 6,
  pomodoroWorkDuration: 25,
  pomodoroBreakDuration: 5,
  pomodoroLongBreakDuration: 15,
  pomodoroSessionsBeforeLongBreak: 4,
  enableNotifications: true,
  enableSounds: true,
  theme: 'system' as const,
  showWeeklyGoals: true,
  showStreakReminders: true,
  showAchievementNotifications: true,
  defaultView: 'dashboard' as const,
  idleDetectionMinutes: 5,
  autoArchiveAfterDays: 30,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Initial state (defaults)
      ...DEFAULT_SETTINGS,

      // Set daily goal hours
      setDailyGoalHours: (hours) => set({ dailyGoalHours: hours }),

      // Set Pomodoro work duration
      setPomodoroWorkDuration: (minutes) => set({ pomodoroWorkDuration: minutes }),

      // Set Pomodoro break duration
      setPomodoroBreakDuration: (minutes) => set({ pomodoroBreakDuration: minutes }),

      // Set Pomodoro long break duration
      setPomodoroLongBreakDuration: (minutes) => set({ pomodoroLongBreakDuration: minutes }),

      // Set Pomodoro sessions before long break
      setPomodoroSessionsBeforeLongBreak: (sessions) =>
        set({ pomodoroSessionsBeforeLongBreak: sessions }),

      // Set enable notifications
      setEnableNotifications: (enabled) => set({ enableNotifications: enabled }),

      // Set enable sounds
      setEnableSounds: (enabled) => set({ enableSounds: enabled }),

      // Set theme
      setTheme: (theme) => set({ theme }),

      // Set show weekly goals
      setShowWeeklyGoals: (show) => set({ showWeeklyGoals: show }),

      // Set show streak reminders
      setShowStreakReminders: (show) => set({ showStreakReminders: show }),

      // Set show achievement notifications
      setShowAchievementNotifications: (show) => set({ showAchievementNotifications: show }),

      // Set default view
      setDefaultView: (view) => set({ defaultView: view }),

      // Set idle detection minutes
      setIdleDetectionMinutes: (minutes) => set({ idleDetectionMinutes: minutes }),

      // Set auto archive after days
      setAutoArchiveAfterDays: (days) => set({ autoArchiveAfterDays: days }),

      // Reset to defaults
      resetToDefaults: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'settings-storage',
    }
  )
);
