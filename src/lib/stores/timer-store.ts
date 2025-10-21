import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PomodoroMode } from '@/types/tracker';

interface TimerState {
  // Timer state
  isTracking: boolean;
  isPaused: boolean;
  startTime: Date | null;
  pausedTime: number;
  elapsedTime: number;
  currentCategory: string;
  activityName: string;

  // Pomodoro state
  isPomodoroEnabled: boolean;
  pomodoroMode: PomodoroMode;
  pomodoroCount: number;
  workSessionTime: number;
  breakDuration: number;
  totalBreakTime: number;
  isBreakTracked: boolean;

  // UI state
  showCompletionDialog: boolean;
  showBreakDialog: boolean;
  showIdleAlert: boolean;
  idleTime: number;
  lastActivity: number;

  // Wake lock
  wakeLock: WakeLockSentinel | null;

  // Actions
  startTracking: (category: string, name?: string) => void;
  pauseTracking: () => void;
  resumeTracking: () => void;
  stopTracking: () => void;
  resetTimer: () => void;
  setElapsedTime: (time: number) => void;
  setCurrentCategory: (category: string) => void;
  setActivityName: (name: string) => void;

  // Pomodoro actions
  togglePomodoroMode: () => void;
  setPomodoroMode: (mode: PomodoroMode) => void;
  setBreakDuration: (duration: number) => void;
  incrementPomodoroCount: () => void;
  resetPomodoroCount: () => void;
  addBreakTime: (time: number) => void;
  setIsBreakTracked: (tracked: boolean) => void;

  // Dialog actions
  setShowCompletionDialog: (show: boolean) => void;
  setShowBreakDialog: (show: boolean) => void;
  setShowIdleAlert: (show: boolean) => void;
  updateLastActivity: () => void;
  setIdleTime: (time: number) => void;

  // Wake lock actions
  setWakeLock: (lock: WakeLockSentinel | null) => void;
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      // Initial timer state
      isTracking: false,
      isPaused: false,
      startTime: null,
      pausedTime: 0,
      elapsedTime: 0,
      currentCategory: '',
      activityName: '',

      // Initial Pomodoro state
      isPomodoroEnabled: false,
      pomodoroMode: 'work',
      pomodoroCount: 0,
      workSessionTime: 0,
      breakDuration: 5,
      totalBreakTime: 0,
      isBreakTracked: false,

      // Initial UI state
      showCompletionDialog: false,
      showBreakDialog: false,
      showIdleAlert: false,
      idleTime: 0,
      lastActivity: Date.now(),

      // Initial wake lock
      wakeLock: null,

      // Start tracking
      startTracking: (category, name = '') =>
        set({
          isTracking: true,
          isPaused: false,
          startTime: new Date(),
          currentCategory: category,
          activityName: name,
          elapsedTime: 0,
          pausedTime: 0,
          pomodoroMode: 'work',
          lastActivity: Date.now(),
        }),

      // Pause tracking
      pauseTracking: () =>
        set((state) => ({
          isPaused: true,
          pausedTime: state.elapsedTime,
        })),

      // Resume tracking
      resumeTracking: () =>
        set((state) => ({
          isPaused: false,
          startTime: new Date(Date.now() - state.pausedTime * 1000),
        })),

      // Stop tracking
      stopTracking: () =>
        set({
          isTracking: false,
          isPaused: false,
          showCompletionDialog: true,
        }),

      // Reset timer
      resetTimer: () =>
        set({
          isTracking: false,
          isPaused: false,
          startTime: null,
          elapsedTime: 0,
          pausedTime: 0,
          currentCategory: '',
          activityName: '',
          pomodoroCount: 0,
          pomodoroMode: 'work',
          workSessionTime: 0,
          totalBreakTime: 0,
          isBreakTracked: false,
          showCompletionDialog: false,
          showBreakDialog: false,
          showIdleAlert: false,
          idleTime: 0,
        }),

      // Set elapsed time
      setElapsedTime: (time) => set({ elapsedTime: time }),

      // Set current category
      setCurrentCategory: (category) => set({ currentCategory: category }),

      // Set activity name
      setActivityName: (name) => set({ activityName: name }),

      // Toggle Pomodoro mode
      togglePomodoroMode: () =>
        set((state) => ({
          isPomodoroEnabled: !state.isPomodoroEnabled,
          pomodoroMode: 'work',
          startTime: state.isTracking ? new Date() : state.startTime,
          elapsedTime: state.isTracking ? 0 : state.elapsedTime,
        })),

      // Set Pomodoro mode
      setPomodoroMode: (mode) =>
        set({
          pomodoroMode: mode,
          startTime: new Date(),
          elapsedTime: 0,
        }),

      // Set break duration
      setBreakDuration: (duration) => set({ breakDuration: duration }),

      // Increment Pomodoro count
      incrementPomodoroCount: () =>
        set((state) => ({ pomodoroCount: state.pomodoroCount + 1 })),

      // Reset Pomodoro count
      resetPomodoroCount: () => set({ pomodoroCount: 0 }),

      // Add break time
      addBreakTime: (time) =>
        set((state) => ({ totalBreakTime: state.totalBreakTime + time })),

      // Set break tracked
      setIsBreakTracked: (tracked) => set({ isBreakTracked: tracked }),

      // Set show completion dialog
      setShowCompletionDialog: (show) => set({ showCompletionDialog: show }),

      // Set show break dialog
      setShowBreakDialog: (show) => set({ showBreakDialog: show }),

      // Set show idle alert
      setShowIdleAlert: (show) => set({ showIdleAlert: show }),

      // Update last activity
      updateLastActivity: () =>
        set({
          lastActivity: Date.now(),
          showIdleAlert: false,
          idleTime: 0,
        }),

      // Set idle time
      setIdleTime: (time) => set({ idleTime: time }),

      // Set wake lock
      setWakeLock: (lock) => set({ wakeLock: lock }),
    }),
    {
      name: 'timer-storage',
      partialize: (state) => ({
        currentCategory: state.currentCategory,
        activityName: state.activityName,
        isPomodoroEnabled: state.isPomodoroEnabled,
        pomodoroCount: state.pomodoroCount,
      }),
    }
  )
);
