import { Activity } from '@/types/tracker';
import { startOfDay, differenceInDays, parseISO, subDays, format } from 'date-fns';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  streakDates: string[]; // ISO date strings of streak days
  lastActivityDate: string | null;
  isTodayTracked: boolean;
  streakStatus: 'active' | 'at-risk' | 'broken' | 'none';
  daysUntilBreak: number; // Days remaining before streak breaks (with forgiveness)
  freezesUsedThisWeek: number;
  canUseFreezeToday: boolean;
}

/**
 * Calculate current and longest streaks from activities
 * Implements forgiveness logic: 1 miss per week is allowed
 */
export function calculateStreaks(activities: Activity[]): StreakData {
  if (activities.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      streakDates: [],
      lastActivityDate: null,
      isTodayTracked: false,
      streakStatus: 'none',
      daysUntilBreak: 0,
      freezesUsedThisWeek: 0,
      canUseFreezeToday: false,
    };
  }

  // Get unique dates with activities (sorted newest first)
  const activityDates = getUniqueDatesWithActivities(activities);

  if (activityDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      streakDates: [],
      lastActivityDate: null,
      isTodayTracked: false,
      streakStatus: 'none',
      daysUntilBreak: 0,
      freezesUsedThisWeek: 0,
      canUseFreezeToday: false,
    };
  }

  const today = startOfDay(new Date());
  const todayStr = format(today, 'yyyy-MM-dd');
  const isTodayTracked = activityDates.includes(todayStr);

  // Calculate current streak with forgiveness
  const { streak: currentStreak, dates: streakDates, freezesUsed } =
    calculateCurrentStreakWithForgiveness(activityDates, today);

  // Calculate longest streak
  const longestStreak = calculateLongestStreak(activityDates);

  // Determine streak status
  const lastActivityDate = activityDates[0];
  const daysSinceLastActivity = differenceInDays(today, parseISO(lastActivityDate));

  let streakStatus: 'active' | 'at-risk' | 'broken' | 'none';
  let daysUntilBreak = 0;
  const canUseFreezeToday = freezesUsed < 1; // Only 1 freeze per week

  if (currentStreak === 0) {
    streakStatus = 'none';
  } else if (isTodayTracked) {
    streakStatus = 'active';
    daysUntilBreak = canUseFreezeToday ? 2 : 1; // Tomorrow or day after if can freeze
  } else if (daysSinceLastActivity === 0) {
    // Today, not tracked yet
    streakStatus = 'active';
    daysUntilBreak = 1;
  } else if (daysSinceLastActivity === 1 && canUseFreezeToday) {
    // Missed yesterday but can use freeze
    streakStatus = 'at-risk';
    daysUntilBreak = 1; // Must track today
  } else if (daysSinceLastActivity >= 2 || (daysSinceLastActivity === 1 && !canUseFreezeToday)) {
    streakStatus = 'broken';
    daysUntilBreak = 0;
  } else {
    streakStatus = 'active';
    daysUntilBreak = 1;
  }

  return {
    currentStreak,
    longestStreak,
    streakDates,
    lastActivityDate,
    isTodayTracked,
    streakStatus,
    daysUntilBreak,
    freezesUsedThisWeek: freezesUsed,
    canUseFreezeToday,
  };
}

/**
 * Get unique dates that have activities (ISO format YYYY-MM-DD)
 * Returns sorted array (newest first)
 */
function getUniqueDatesWithActivities(activities: Activity[]): string[] {
  const dateSet = new Set<string>();

  activities.forEach((activity) => {
    const date = startOfDay(new Date(activity.startTime));
    const dateStr = format(date, 'yyyy-MM-dd');
    dateSet.add(dateStr);
  });

  return Array.from(dateSet).sort((a, b) => b.localeCompare(a)); // Newest first
}

/**
 * Calculate current streak with forgiveness logic
 * Allows 1 missed day per 7-day rolling window
 */
function calculateCurrentStreakWithForgiveness(
  activityDates: string[],
  today: Date
): { streak: number; dates: string[]; freezesUsed: number } {
  if (activityDates.length === 0) {
    return { streak: 0, dates: [], freezesUsed: 0 };
  }

  const streakDates: string[] = [];
  let currentDate = today;
  let freezesUsedInWindow = 0;
  let consecutiveMisses = 0;

  // Start from today and go backwards
  for (let i = 0; i < 365; i++) { // Max 365 days check
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    const hasActivity = activityDates.includes(dateStr);

    if (hasActivity) {
      streakDates.push(dateStr);
      consecutiveMisses = 0; // Reset consecutive misses
    } else {
      consecutiveMisses++;

      // Check if we can use forgiveness
      if (consecutiveMisses === 1 && freezesUsedInWindow < 1) {
        // Use forgiveness for this miss
        freezesUsedInWindow++;
        streakDates.push(dateStr + '-frozen'); // Mark as frozen day
      } else {
        // Streak is broken
        break;
      }
    }

    // Reset freeze counter every 7 days
    if ((i + 1) % 7 === 0) {
      freezesUsedInWindow = 0;
    }

    // Move to previous day
    currentDate = subDays(currentDate, 1);

    // Stop if we've gone beyond the oldest activity
    const oldestDate = activityDates[activityDates.length - 1];
    if (format(currentDate, 'yyyy-MM-dd') < oldestDate) {
      break;
    }
  }

  // Filter out frozen markers for final dates
  const finalDates = streakDates.filter(d => !d.includes('-frozen'));

  return {
    streak: finalDates.length,
    dates: finalDates.reverse(), // Oldest first for display
    freezesUsed: freezesUsedInWindow,
  };
}

/**
 * Calculate longest streak ever (no forgiveness for historical data)
 */
function calculateLongestStreak(activityDates: string[]): number {
  if (activityDates.length === 0) return 0;

  // Sort oldest first for calculation
  const sortedDates = [...activityDates].sort((a, b) => a.localeCompare(b));

  let longestStreak = 1;
  let currentStreakLength = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prevDate = parseISO(sortedDates[i - 1]);
    const currDate = parseISO(sortedDates[i]);
    const daysDiff = differenceInDays(currDate, prevDate);

    if (daysDiff === 1) {
      // Consecutive day
      currentStreakLength++;
      longestStreak = Math.max(longestStreak, currentStreakLength);
    } else {
      // Streak broken
      currentStreakLength = 1;
    }
  }

  return longestStreak;
}

/**
 * Get streak message based on status
 */
export function getStreakMessage(streakData: StreakData): string {
  const { currentStreak, streakStatus, daysUntilBreak, canUseFreezeToday } = streakData;

  if (streakStatus === 'none') {
    return "Start your streak today! 🎯";
  }

  if (streakStatus === 'active') {
    if (currentStreak === 1) {
      return "Great start! Keep it going! 🔥";
    } else if (currentStreak < 7) {
      return `${currentStreak} days strong! 💪`;
    } else if (currentStreak < 30) {
      return `${currentStreak} day streak! You're on fire! 🔥`;
    } else {
      return `${currentStreak} day streak! Legendary! 🏆`;
    }
  }

  if (streakStatus === 'at-risk') {
    if (canUseFreezeToday) {
      return `Don't break your ${currentStreak}-day streak! Track today! ⚠️`;
    } else {
      return `Streak at risk! Track today to save it! 🚨`;
    }
  }

  if (streakStatus === 'broken') {
    return "Streak broken. Start fresh! 💪";
  }

  return "Track your activities! 📊";
}

/**
 * Get streak emoji based on length
 */
export function getStreakEmoji(streak: number): string {
  if (streak === 0) return '⚪';
  if (streak < 3) return '🔥';
  if (streak < 7) return '🔥🔥';
  if (streak < 30) return '🔥🔥🔥';
  return '🏆';
}

/**
 * Check if user should get a streak reminder
 */
export function shouldShowStreakReminder(streakData: StreakData): boolean {
  const { streakStatus, currentStreak, isTodayTracked } = streakData;

  // Don't show if already tracked today
  if (isTodayTracked) return false;

  // Show if streak is at risk or active and >= 3 days
  return streakStatus === 'at-risk' || (streakStatus === 'active' && currentStreak >= 3);
}
