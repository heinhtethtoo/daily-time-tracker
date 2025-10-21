import { Activity } from '@/types/tracker';
import { CATEGORIES } from '@/constants/categories';
import { getHours, getDay, startOfDay, subDays, format } from 'date-fns';

export interface CategorySuggestion {
  categoryId: string;
  categoryName: string;
  confidence: 'high' | 'medium' | 'low';
  reason: string;
  emoji: string;
}

/**
 * Get smart category suggestions based on:
 * 1. Time of day patterns
 * 2. Day of week patterns
 * 3. Historical user behavior
 * Returns top 3 suggestions
 */
export function getSmartCategorySuggestions(
  activities: Activity[],
  limit: number = 3
): CategorySuggestion[] {
  const now = new Date();
  const hour = getHours(now);
  const dayOfWeek = getDay(now); // 0 = Sunday, 1 = Monday, etc.

  // Get suggestions from different strategies
  const timeBasedSuggestions = getTimeBasedSuggestions(hour);
  const historyBasedSuggestions = getHistoryBasedSuggestions(activities, hour, dayOfWeek);
  const frequencySuggestions = getFrequencySuggestions(activities);

  // Combine and rank suggestions
  const allSuggestions = [
    ...historyBasedSuggestions.map(s => ({ ...s, weight: 3 })), // Highest weight
    ...timeBasedSuggestions.map(s => ({ ...s, weight: 2 })),
    ...frequencySuggestions.map(s => ({ ...s, weight: 1 })),
  ];

  // Remove duplicates, keeping highest weight
  const uniqueSuggestions = new Map<string, CategorySuggestion & { weight: number }>();

  allSuggestions.forEach(suggestion => {
    const existing = uniqueSuggestions.get(suggestion.categoryId);
    if (!existing || suggestion.weight > existing.weight) {
      uniqueSuggestions.set(suggestion.categoryId, suggestion);
    }
  });

  // Sort by weight and return top N
  return Array.from(uniqueSuggestions.values())
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit)
    .map(({ weight, ...suggestion }) => suggestion);
}

/**
 * Time-based suggestions
 * Different activities are suggested based on time of day
 */
function getTimeBasedSuggestions(hour: number): CategorySuggestion[] {
  const suggestions: CategorySuggestion[] = [];

  // Early Morning (5-8 AM)
  if (hour >= 5 && hour < 8) {
    suggestions.push({
      categoryId: 'planning',
      categoryName: 'Planning',
      confidence: 'high',
      reason: 'Morning is great for planning your day',
      emoji: '📋',
    });
    suggestions.push({
      categoryId: 'spiritual',
      categoryName: 'Spiritual',
      confidence: 'medium',
      reason: 'Start your day with mindfulness',
      emoji: '🧘',
    });
    suggestions.push({
      categoryId: 'health',
      categoryName: 'Health',
      confidence: 'medium',
      reason: 'Morning exercise energizes your day',
      emoji: '💪',
    });
  }

  // Mid Morning (8-12 PM)
  else if (hour >= 8 && hour < 12) {
    suggestions.push({
      categoryId: 'work',
      categoryName: 'Work',
      confidence: 'high',
      reason: 'Peak productivity hours for focused work',
      emoji: '💻',
    });
    suggestions.push({
      categoryId: 'learning',
      categoryName: 'Learning',
      confidence: 'high',
      reason: 'Your brain is fresh for learning',
      emoji: '📚',
    });
    suggestions.push({
      categoryId: 'business',
      categoryName: 'Business',
      confidence: 'medium',
      reason: 'Good time for business tasks',
      emoji: '💼',
    });
  }

  // Lunch (12-2 PM)
  else if (hour >= 12 && hour < 14) {
    suggestions.push({
      categoryId: 'break',
      categoryName: 'Break',
      confidence: 'high',
      reason: 'Time for a refreshing break',
      emoji: '☕',
    });
    suggestions.push({
      categoryId: 'personal',
      categoryName: 'Personal',
      confidence: 'medium',
      reason: 'Personal time during lunch',
      emoji: '🌟',
    });
    suggestions.push({
      categoryId: 'health',
      categoryName: 'Health',
      confidence: 'low',
      reason: 'Quick workout or walk',
      emoji: '💪',
    });
  }

  // Afternoon (2-6 PM)
  else if (hour >= 14 && hour < 18) {
    suggestions.push({
      categoryId: 'work',
      categoryName: 'Work',
      confidence: 'high',
      reason: 'Continue your productive afternoon',
      emoji: '💻',
    });
    suggestions.push({
      categoryId: 'business',
      categoryName: 'Business',
      confidence: 'medium',
      reason: 'Good for meetings and collaboration',
      emoji: '💼',
    });
    suggestions.push({
      categoryId: 'learning',
      categoryName: 'Learning',
      confidence: 'medium',
      reason: 'Afternoon learning session',
      emoji: '📚',
    });
  }

  // Evening (6-9 PM)
  else if (hour >= 18 && hour < 21) {
    suggestions.push({
      categoryId: 'personal',
      categoryName: 'Personal',
      confidence: 'high',
      reason: 'Wind down with personal activities',
      emoji: '🌟',
    });
    suggestions.push({
      categoryId: 'learning',
      categoryName: 'Learning',
      confidence: 'medium',
      reason: 'Evening is great for reading',
      emoji: '📚',
    });
    suggestions.push({
      categoryId: 'spiritual',
      categoryName: 'Spiritual',
      confidence: 'medium',
      reason: 'Evening meditation or reflection',
      emoji: '🧘',
    });
  }

  // Night (9 PM - 5 AM)
  else {
    suggestions.push({
      categoryId: 'personal',
      categoryName: 'Personal',
      confidence: 'medium',
      reason: 'Personal time before bed',
      emoji: '🌟',
    });
    suggestions.push({
      categoryId: 'planning',
      categoryName: 'Planning',
      confidence: 'low',
      reason: 'Plan tomorrow before sleeping',
      emoji: '📋',
    });
    suggestions.push({
      categoryId: 'break',
      categoryName: 'Break',
      confidence: 'high',
      reason: 'Time to rest and recharge',
      emoji: '☕',
    });
  }

  return suggestions;
}

/**
 * History-based suggestions
 * What did user typically do at this time on this day of week?
 */
function getHistoryBasedSuggestions(
  activities: Activity[],
  currentHour: number,
  currentDayOfWeek: number
): CategorySuggestion[] {
  if (activities.length < 7) {
    // Not enough history
    return [];
  }

  // Look at same time (+/- 2 hours) on same day of week for past 4 weeks
  const relevantActivities: { category: string; count: number }[] = [];
  const categoryCount: Record<string, number> = {};

  for (let weeksAgo = 1; weeksAgo <= 4; weeksAgo++) {
    const targetDate = subDays(new Date(), weeksAgo * 7);
    const targetDayOfWeek = getDay(targetDate);

    if (targetDayOfWeek !== currentDayOfWeek) continue;

    const targetDateStr = format(startOfDay(targetDate), 'yyyy-MM-dd');

    activities.forEach(activity => {
      const activityDate = format(startOfDay(new Date(activity.startTime)), 'yyyy-MM-dd');
      const activityHour = getHours(new Date(activity.startTime));

      // Same day and similar time window
      if (activityDate === targetDateStr && Math.abs(activityHour - currentHour) <= 2) {
        categoryCount[activity.category] = (categoryCount[activity.category] || 0) + 1;
      }
    });
  }

  // Convert to suggestions
  const suggestions: CategorySuggestion[] = Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([categoryId, count]) => {
      const category = CATEGORIES.find(c => c.id === categoryId);
      let confidence: 'high' | 'medium' | 'low' = 'low';

      if (count >= 3) confidence = 'high';
      else if (count >= 2) confidence = 'medium';

      return {
        categoryId,
        categoryName: category?.name || categoryId,
        confidence,
        reason: `You usually do this ${count}x at this time`,
        emoji: category?.iconColor || '📊',
      };
    });

  return suggestions;
}

/**
 * Frequency-based suggestions
 * Most frequently used categories overall
 */
function getFrequencySuggestions(activities: Activity[]): CategorySuggestion[] {
  if (activities.length === 0) return [];

  const categoryCount: Record<string, number> = {};

  activities.forEach(activity => {
    categoryCount[activity.category] = (categoryCount[activity.category] || 0) + 1;
  });

  return Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([categoryId, count]) => {
      const category = CATEGORIES.find(c => c.id === categoryId);

      return {
        categoryId,
        categoryName: category?.name || categoryId,
        confidence: 'low',
        reason: `Your most frequent category (${count}x)`,
        emoji: category?.iconColor || '📊',
      };
    });
}

/**
 * Get suggestion for quick start (single best suggestion)
 */
export function getQuickStartSuggestion(activities: Activity[]): CategorySuggestion | null {
  const suggestions = getSmartCategorySuggestions(activities, 1);
  return suggestions.length > 0 ? suggestions[0] : null;
}

/**
 * Get time-appropriate greeting with suggestion
 */
export function getGreetingWithSuggestion(activities: Activity[]): {
  greeting: string;
  suggestion: CategorySuggestion | null;
} {
  const hour = getHours(new Date());
  let greeting = '';

  if (hour >= 5 && hour < 12) {
    greeting = 'Good morning! Ready to start your day?';
  } else if (hour >= 12 && hour < 17) {
    greeting = `Good afternoon! How's your day going?`;
  } else if (hour >= 17 && hour < 21) {
    greeting = 'Good evening! Time to wind down?';
  } else {
    greeting = `Still up? Don't forget to rest!`;
  }

  const suggestion = getQuickStartSuggestion(activities);

  return { greeting, suggestion };
}
