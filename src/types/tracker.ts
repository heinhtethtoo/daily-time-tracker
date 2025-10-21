// Type definitions for Daily Time Tracker

export interface Category {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  iconColor: string;
  icon?: string; // Optional lucide-react icon name
}

export interface Activity {
  id: number | string;
  category: string;
  name: string;
  color: string;
  startTime: Date;
  endTime?: Date;
  timestamp: number;
  inProgress: boolean;
  isPomodoroEnabled: boolean;
  durationInSeconds: number;
  description?: string;
  accomplishments?: string;
  rating: number; // 1-5 stars
  pomodorosCompleted?: number;
  totalBreakTime?: number; // in seconds
  dayOfWeek?: string;
  dateString?: string;
}

export interface CompletionDetails {
  description: string;
  accomplishments: string;
  rating: number;
}

export interface ArchivedActivities {
  [dateString: string]: Activity[];
}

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

export interface TimerState {
  isTracking: boolean;
  currentCategory: string | null;
  activityName: string;
  startTime: Date | null;
  elapsedTime: number;
}

export interface PomodoroState {
  enabled: boolean;
  mode: PomodoroMode;
  count: number;
  breakDuration: number; // minutes
  workDuration: number; // default 25 minutes
  totalBreakTime: number; // seconds
  wakeLockActive: boolean;
}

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

export type TabType = 'activities' | 'summary' | 'weekly' | 'dashboard' | 'history' | 'analytics' | 'settings';
export type PomodoroMode = 'work' | 'break';