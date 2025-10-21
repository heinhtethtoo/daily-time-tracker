import { Activity } from '@/types/tracker';
import { startOfWeek, endOfWeek, isWithinInterval, differenceInSeconds } from 'date-fns';

export interface FocusScoreData {
  totalScore: number; // 0-100
  breakdown: {
    consistency: { score: number; max: 40; details: string };
    deepWork: { score: number; max: 30; details: string };
    balance: { score: number; max: 20; details: string };
    streakBonus: { score: number; max: 10; details: string };
  };
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  message: string;
  comparisonToLastWeek: number; // Percentage change
}

/**
 * Calculate Focus Score (0-100) based on:
 * - Consistency (40pts): Days tracked this week
 * - Deep Work (30pts): Long focused sessions
 * - Balance (20pts): Category variety
 * - Streak Bonus (10pts): Current streak
 */
export function calculateFocusScore(
  activities: Activity[],
  currentStreak: number = 0,
  lastWeekScore?: number
): FocusScoreData {
  // Filter activities for this week
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // Monday
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 }); // Sunday

  const thisWeekActivities = activities.filter((activity) =>
    isWithinInterval(new Date(activity.startTime), { start: weekStart, end: weekEnd })
  );

  // Calculate each component
  const consistency = calculateConsistency(thisWeekActivities, weekStart, weekEnd);
  const deepWork = calculateDeepWork(thisWeekActivities);
  const balance = calculateBalance(thisWeekActivities);
  const streakBonus = calculateStreakBonus(currentStreak);

  // Total score
  const totalScore = Math.round(
    consistency.score + deepWork.score + balance.score + streakBonus.score
  );

  // Grade
  const grade = getGrade(totalScore);

  // Message
  const message = getMessage(totalScore, grade);

  // Comparison to last week
  const comparisonToLastWeek = lastWeekScore
    ? Math.round(((totalScore - lastWeekScore) / lastWeekScore) * 100)
    : 0;

  return {
    totalScore,
    breakdown: {
      consistency,
      deepWork,
      balance,
      streakBonus,
    },
    grade,
    message,
    comparisonToLastWeek,
  };
}

/**
 * Consistency Score (40 points max)
 * Based on number of unique days tracked this week
 */
function calculateConsistency(
  activities: Activity[],
  weekStart: Date,
  weekEnd: Date
): { score: number; max: 40; details: string } {
  const uniqueDays = new Set<string>();

  activities.forEach((activity) => {
    const date = new Date(activity.startTime).toISOString().split('T')[0];
    uniqueDays.add(date);
  });

  const daysTracked = uniqueDays.size;
  const score = Math.round((daysTracked / 7) * 40);

  let details = `${daysTracked}/7 days tracked`;
  if (daysTracked === 7) details += ' - Perfect! 🎯';
  else if (daysTracked >= 5) details += ' - Great consistency! 💪';
  else if (daysTracked >= 3) details += ' - Good progress 👍';
  else details += ' - Room for improvement';

  return { score, max: 40, details };
}

/**
 * Deep Work Score (30 points max)
 * Based on long focused sessions (>60 min)
 */
function calculateDeepWork(activities: Activity[]): {
  score: number;
  max: 30;
  details: string;
} {
  // Calculate total deep work hours (sessions > 60 minutes)
  let deepWorkSeconds = 0;
  let deepWorkSessions = 0;

  activities.forEach((activity) => {
    if (activity.durationInSeconds && activity.durationInSeconds >= 3600) {
      // 60 minutes or more
      deepWorkSeconds += activity.durationInSeconds;
      deepWorkSessions++;
    }
  });

  const deepWorkHours = deepWorkSeconds / 3600;

  // Score: max at 4+ hours of deep work per day average
  // Target: 4 hours/day * 7 days = 28 hours/week
  const targetHours = 28;
  const score = Math.round(Math.min(deepWorkHours / targetHours, 1) * 30);

  let details = `${deepWorkHours.toFixed(1)}hrs deep work (${deepWorkSessions} sessions)`;
  if (deepWorkHours >= 20) details += ' - Exceptional! 🏆';
  else if (deepWorkHours >= 10) details += ' - Strong focus 🎯';
  else if (deepWorkHours >= 5) details += ' - Good sessions 💪';
  else details += ' - Try longer sessions';

  return { score, max: 30, details };
}

/**
 * Balance Score (20 points max)
 * Based on variety of categories used
 */
function calculateBalance(activities: Activity[]): {
  score: number;
  max: 20;
  details: string;
} {
  const categoriesUsed = new Set<string>();

  activities.forEach((activity) => {
    categoriesUsed.add(activity.category);
  });

  const varietyCount = categoriesUsed.size;
  const totalCategories = 8; // We have 8 categories

  const score = Math.round((varietyCount / totalCategories) * 20);

  let details = `${varietyCount}/8 categories used`;
  if (varietyCount >= 6) details += ' - Well-balanced! 🌟';
  else if (varietyCount >= 4) details += ' - Good variety 👍';
  else if (varietyCount >= 2) details += ' - Try more categories';
  else details += ' - Explore other areas';

  return { score, max: 20, details };
}

/**
 * Streak Bonus (10 points max)
 * Based on current tracking streak
 */
function calculateStreakBonus(currentStreak: number): {
  score: number;
  max: 10;
  details: string;
} {
  // Max bonus at 7+ day streak
  const score = Math.round(Math.min(currentStreak / 7, 1) * 10);

  let details = `${currentStreak} day streak`;
  if (currentStreak >= 30) details += ' - Legendary! 🏆';
  else if (currentStreak >= 7) details += ' - Keep it up! 🔥';
  else if (currentStreak >= 3) details += ' - Building momentum 💪';
  else if (currentStreak >= 1) details += ' - Good start! 🎯';
  else details = 'No active streak';

  return { score, max: 10, details };
}

/**
 * Get letter grade based on score
 */
function getGrade(score: number): 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' {
  if (score >= 95) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

/**
 * Get motivational message based on score
 */
function getMessage(score: number, grade: string): string {
  if (grade === 'A+') {
    return "Outstanding performance! You're crushing it! 🏆";
  }
  if (grade === 'A') {
    return 'Excellent work! Keep up the great momentum! 🔥';
  }
  if (grade === 'B') {
    return "Good progress! You're on the right track! 💪";
  }
  if (grade === 'C') {
    return 'Room for improvement. Stay consistent! 📈';
  }
  if (grade === 'D') {
    return 'Need more focus. You can do better! 🎯';
  }
  return "Let's build better habits together! 🌱";
}

/**
 * Calculate category time distribution for balance analysis
 */
export function calculateCategoryDistribution(activities: Activity[]): {
  category: string;
  hours: number;
  percentage: number;
}[] {
  const categoryTotals: Record<string, number> = {};
  let totalSeconds = 0;

  activities.forEach((activity) => {
    if (activity.durationInSeconds) {
      categoryTotals[activity.category] =
        (categoryTotals[activity.category] || 0) + activity.durationInSeconds;
      totalSeconds += activity.durationInSeconds;
    }
  });

  return Object.entries(categoryTotals)
    .map(([category, seconds]) => ({
      category,
      hours: seconds / 3600,
      percentage: totalSeconds > 0 ? Math.round((seconds / totalSeconds) * 100) : 0,
    }))
    .sort((a, b) => b.hours - a.hours);
}

/**
 * Get productivity insights based on focus score data
 */
export function getProductivityInsights(scoreData: FocusScoreData): string[] {
  const insights: string[] = [];
  const { breakdown, totalScore } = scoreData;

  // Consistency insights
  if (breakdown.consistency.score < 20) {
    insights.push('📅 Track more days this week to boost your consistency score');
  } else if (breakdown.consistency.score >= 35) {
    insights.push('🎯 Amazing consistency! Keep showing up daily');
  }

  // Deep work insights
  if (breakdown.deepWork.score < 15) {
    insights.push('⏱️ Try longer focus sessions (60+ minutes) for better deep work');
  } else if (breakdown.deepWork.score >= 25) {
    insights.push('🔥 Excellent deep work! Your focus sessions are paying off');
  }

  // Balance insights
  if (breakdown.balance.score < 10) {
    insights.push('🌈 Explore more activity categories for a balanced life');
  } else if (breakdown.balance.score >= 16) {
    insights.push('⚖️ Great balance across different life areas');
  }

  // Streak insights
  if (breakdown.streakBonus.score < 5) {
    insights.push('🔥 Build a streak! Consistent tracking unlocks bonus points');
  } else if (breakdown.streakBonus.score >= 8) {
    insights.push('🏆 Your streak is adding great momentum!');
  }

  // Overall insights
  if (totalScore >= 85) {
    insights.push('⭐ You\'re in the top tier! Maintain this excellence');
  } else if (totalScore < 50) {
    insights.push('💪 Small daily improvements lead to big results. Keep going!');
  }

  return insights.slice(0, 3); // Return top 3 insights
}

/**
 * Get focus grade info (exported wrapper)
 */
export function getFocusGrade(score: number): {
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  message: string;
  emoji: string;
} {
  const grade = getGrade(score);
  const message = getMessage(score, grade);
  let emoji = '📊';
  
  if (grade === 'A+') emoji = '🏆';
  else if (grade === 'A') emoji = '🔥';
  else if (grade === 'B') emoji = '💪';
  else if (grade === 'C') emoji = '📈';
  else if (grade === 'D') emoji = '🎯';
  else emoji = '🌱';
  
  return { grade, message, emoji };
}
