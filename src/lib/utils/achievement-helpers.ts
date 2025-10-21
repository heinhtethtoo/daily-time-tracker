import { Activity } from '@/types/tracker';
import { Achievement } from '@/lib/stores/achievements-store';
import confetti from 'canvas-confetti';

/**
 * Calculate stats needed for achievement checking
 */
export function calculateAchievementStats(activities: Activity[], currentStreak: number) {
  const completedActivities = activities.filter(a => !a.inProgress);

  // Total hours tracked
  const totalSeconds = completedActivities.reduce(
    (sum, a) => sum + (a.durationInSeconds || 0),
    0
  );
  const totalHours = totalSeconds / 3600;

  // Categories used
  const categoriesUsed = [...new Set(completedActivities.map(a => a.category))];

  // Activities today
  const today = new Date().toISOString().split('T')[0];
  const activitiesToday = completedActivities.filter(a => {
    const activityDate = new Date(a.startTime).toISOString().split('T')[0];
    return activityDate === today;
  }).length;

  // Category hours (for today)
  const categoryHours: Record<string, number> = {};
  completedActivities.forEach(activity => {
    const activityDate = new Date(activity.startTime).toISOString().split('T')[0];
    if (activityDate === today && activity.durationInSeconds) {
      const hours = activity.durationInSeconds / 3600;
      categoryHours[activity.category] = (categoryHours[activity.category] || 0) + hours;
    }
  });

  return {
    totalHours,
    currentStreak,
    categoriesUsed,
    activitiesToday,
    totalActivities: completedActivities.length,
    categoryHours,
  };
}

/**
 * Trigger confetti celebration for achievement unlock
 */
export function celebrateAchievement(achievement: Achievement) {
  // Play confetti animation
  const duration = 3000;
  const animationEnd = Date.now() + duration;

  const colors = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4'];

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors,
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors,
    });

    if (Date.now() < animationEnd) {
      requestAnimationFrame(frame);
    }
  })();

  // Play sound if enabled (optional - would need audio file)
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    // Simple audio feedback using speech synthesis
    const utterance = new SpeechSynthesisUtterance('Achievement unlocked!');
    utterance.rate = 1.5;
    utterance.pitch = 1.2;
    utterance.volume = 0.3;
    // window.speechSynthesis.speak(utterance); // Commented out to not be annoying
  }
}

/**
 * Show achievement notification
 */
export function showAchievementNotification(achievement: Achievement) {
  if (typeof window === 'undefined') return;

  // Browser notification (if permission granted)
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('🏆 Achievement Unlocked!', {
      body: `${achievement.icon} ${achievement.name}: ${achievement.description}`,
      icon: '/icon-192x192.png', // Would need app icon
      badge: '/badge-72x72.png',
      tag: `achievement-${achievement.id}`,
      requireInteraction: false,
    });
  }
}

/**
 * Request notification permission
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

/**
 * Get achievement category color
 */
export function getAchievementCategoryColor(
  category: Achievement['category']
): string {
  switch (category) {
    case 'beginner':
      return '#10B981'; // Green
    case 'intermediate':
      return '#F59E0B'; // Amber
    case 'advanced':
      return '#6366F1'; // Indigo
    case 'secret':
      return '#EC4899'; // Pink
    default:
      return '#6B7280'; // Gray
  }
}

/**
 * Get achievement progress percentage
 */
export function getAchievementProgress(achievement: Achievement): number {
  if (achievement.unlocked) return 100;
  return Math.min(Math.round((achievement.progress / achievement.requirement) * 100), 100);
}

/**
 * Get achievement rarity text
 */
export function getAchievementRarity(category: Achievement['category']): string {
  switch (category) {
    case 'beginner':
      return 'Common';
    case 'intermediate':
      return 'Uncommon';
    case 'advanced':
      return 'Rare';
    case 'secret':
      return 'Epic';
    default:
      return 'Unknown';
  }
}

/**
 * Sort achievements by category and progress
 */
export function sortAchievements(achievements: Achievement[]): Achievement[] {
  const categoryOrder = {
    beginner: 0,
    intermediate: 1,
    advanced: 2,
    secret: 3,
  };

  return [...achievements].sort((a, b) => {
    // First by category
    const categoryDiff = categoryOrder[a.category] - categoryOrder[b.category];
    if (categoryDiff !== 0) return categoryDiff;

    // Then by unlocked status (unlocked last)
    if (a.unlocked && !b.unlocked) return 1;
    if (!a.unlocked && b.unlocked) return -1;

    // Then by progress (highest first)
    return getAchievementProgress(b) - getAchievementProgress(a);
  });
}

/**
 * Get next achievement to unlock (closest to completion)
 */
export function getNextAchievement(achievements: Achievement[]): Achievement | null {
  const locked = achievements.filter(a => !a.unlocked);

  if (locked.length === 0) return null;

  return locked.reduce((closest, current) => {
    const closestProgress = getAchievementProgress(closest);
    const currentProgress = getAchievementProgress(current);
    return currentProgress > closestProgress ? current : closest;
  });
}

/**
 * Get achievement summary statistics
 */
export function getAchievementSummary(achievements: Achievement[]) {
  const total = achievements.length;
  const unlocked = achievements.filter(a => a.unlocked).length;
  const percentage = total > 0 ? Math.round((unlocked / total) * 100) : 0;

  const byCategory = {
    beginner: {
      total: achievements.filter(a => a.category === 'beginner').length,
      unlocked: achievements.filter(a => a.category === 'beginner' && a.unlocked).length,
    },
    intermediate: {
      total: achievements.filter(a => a.category === 'intermediate').length,
      unlocked: achievements.filter(a => a.category === 'intermediate' && a.unlocked).length,
    },
    advanced: {
      total: achievements.filter(a => a.category === 'advanced').length,
      unlocked: achievements.filter(a => a.category === 'advanced' && a.unlocked).length,
    },
    secret: {
      total: achievements.filter(a => a.category === 'secret').length,
      unlocked: achievements.filter(a => a.category === 'secret' && a.unlocked).length,
    },
  };

  return {
    total,
    unlocked,
    locked: total - unlocked,
    percentage,
    byCategory,
  };
}

/**
 * Format achievement unlock date
 */
export function formatUnlockDate(date?: Date): string {
  if (!date) return 'Not unlocked';

  const now = new Date();
  const unlockDate = new Date(date);
  const diffMs = now.getTime() - unlockDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return unlockDate.toLocaleDateString();
}

/**
 * Get motivational message for achievement progress
 */
export function getAchievementMotivation(achievement: Achievement): string {
  const progress = getAchievementProgress(achievement);

  if (achievement.unlocked) {
    return `Unlocked ${formatUnlockDate(achievement.unlockedAt)}! 🎉`;
  }

  if (progress >= 75) {
    return `Almost there! ${100 - progress}% to go! 💪`;
  }

  if (progress >= 50) {
    return `Halfway there! Keep pushing! 🔥`;
  }

  if (progress >= 25) {
    return `Making progress! ${progress}% complete 📈`;
  }

  return `Just getting started! ${progress}% done 🎯`;
}
