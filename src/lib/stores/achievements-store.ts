import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'beginner' | 'intermediate' | 'advanced' | 'secret';
  requirement: number;
  progress: number;
  unlocked: boolean;
  unlockedAt?: Date;
}

interface AchievementsState {
  // State
  achievements: Record<string, Achievement>;
  recentlyUnlocked: string[];
  insightsViewCount: number;

  // Actions
  initializeAchievements: () => void;
  checkAndUnlockAchievements: (stats: {
    totalHours: number;
    currentStreak: number;
    categoriesUsed: string[];
    activitiesToday: number;
    totalActivities: number;
    categoryHours: Record<string, number>;
  }) => string[]; // Returns newly unlocked achievement IDs
  unlockAchievement: (id: string) => void;
  updateProgress: (id: string, progress: number) => void;
  clearRecentlyUnlocked: () => void;
  incrementInsightsView: () => void;

  // Computed
  getUnlockedAchievements: () => Achievement[];
  getLockedAchievements: () => Achievement[];
  getAchievementById: (id: string) => Achievement | undefined;
  getTotalUnlocked: () => number;
  getUnlockPercentage: () => number;
}

// Achievement definitions
const INITIAL_ACHIEVEMENTS: Achievement[] = [
  // Beginner
  {
    id: 'first-steps',
    name: 'First Steps',
    description: 'Track your first activity',
    icon: '🎯',
    category: 'beginner',
    requirement: 1,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'time-keeper',
    name: 'Time Keeper',
    description: 'Track 1 hour total',
    icon: '⏱️',
    category: 'beginner',
    requirement: 1,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'streak-starter',
    name: 'Streak Starter',
    description: 'Maintain a 3-day streak',
    icon: '🔥',
    category: 'beginner',
    requirement: 3,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'category-explorer',
    name: 'Category Explorer',
    description: 'Try all 8 categories',
    icon: '📚',
    category: 'beginner',
    requirement: 8,
    progress: 0,
    unlocked: false,
  },

  // Intermediate
  {
    id: 'dedication',
    name: 'Dedication',
    description: 'Track 10 hours total',
    icon: '💪',
    category: 'intermediate',
    requirement: 10,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Track for 7 consecutive days',
    icon: '🏃',
    category: 'intermediate',
    requirement: 7,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'focused',
    name: 'Focused',
    description: 'Track 5 hours in a single category in one day',
    icon: '🎯',
    category: 'intermediate',
    requirement: 5,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    description: 'Complete 10 activities in one day',
    icon: '⚡',
    category: 'intermediate',
    requirement: 10,
    progress: 0,
    unlocked: false,
  },

  // Advanced
  {
    id: 'century-club',
    name: 'Century Club',
    description: 'Track 100 hours total',
    icon: '🏆',
    category: 'advanced',
    requirement: 100,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'streak-master',
    name: 'Streak Master',
    description: 'Maintain a 30-day streak',
    icon: '🔥',
    category: 'advanced',
    requirement: 30,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'data-nerd',
    name: 'Data Nerd',
    description: 'View insights 20 times',
    icon: '📈',
    category: 'advanced',
    requirement: 20,
    progress: 0,
    unlocked: false,
  },
  {
    id: 'balanced',
    name: 'Balanced',
    description: 'Equal time in Work, Personal, and Learning in one week',
    icon: '🌟',
    category: 'advanced',
    requirement: 1,
    progress: 0,
    unlocked: false,
  },
];

export const useAchievementsStore = create<AchievementsState>()(
  persist(
    (set, get) => ({
      // Initial state
      achievements: {},
      recentlyUnlocked: [],
      insightsViewCount: 0,

      // Initialize achievements
      initializeAchievements: () => {
        const current = get().achievements;
        const initialized: Record<string, Achievement> = {};

        INITIAL_ACHIEVEMENTS.forEach((achievement) => {
          initialized[achievement.id] = current[achievement.id] || { ...achievement };
        });

        set({ achievements: initialized });
      },

      // Check and unlock achievements based on stats
      checkAndUnlockAchievements: (stats) => {
        const newlyUnlocked: string[] = [];
        let achievements = { ...get().achievements };
        // Auto-initialize if empty
        if (Object.keys(achievements).length === 0) {
          get().initializeAchievements();
          achievements = { ...get().achievements };
        }

        // First Steps
        if (stats.totalActivities >= 1 && !achievements['first-steps'].unlocked) {
          achievements['first-steps'].unlocked = true;
          achievements['first-steps'].unlockedAt = new Date();
          achievements['first-steps'].progress = 1;
          newlyUnlocked.push('first-steps');
        }

        // Time Keeper
        if (stats.totalHours >= 1 && !achievements['time-keeper'].unlocked) {
          achievements['time-keeper'].unlocked = true;
          achievements['time-keeper'].unlockedAt = new Date();
          achievements['time-keeper'].progress = 1;
          newlyUnlocked.push('time-keeper');
        } else {
          achievements['time-keeper'].progress = Math.min(stats.totalHours, 1);
        }

        // Streak Starter
        if (stats.currentStreak >= 3 && !achievements['streak-starter'].unlocked) {
          achievements['streak-starter'].unlocked = true;
          achievements['streak-starter'].unlockedAt = new Date();
          achievements['streak-starter'].progress = 3;
          newlyUnlocked.push('streak-starter');
        } else {
          achievements['streak-starter'].progress = Math.min(stats.currentStreak, 3);
        }

        // Category Explorer
        if (stats.categoriesUsed.length >= 8 && !achievements['category-explorer'].unlocked) {
          achievements['category-explorer'].unlocked = true;
          achievements['category-explorer'].unlockedAt = new Date();
          achievements['category-explorer'].progress = 8;
          newlyUnlocked.push('category-explorer');
        } else {
          achievements['category-explorer'].progress = stats.categoriesUsed.length;
        }

        // Dedication
        if (stats.totalHours >= 10 && !achievements['dedication'].unlocked) {
          achievements['dedication'].unlocked = true;
          achievements['dedication'].unlockedAt = new Date();
          achievements['dedication'].progress = 10;
          newlyUnlocked.push('dedication');
        } else {
          achievements['dedication'].progress = Math.min(stats.totalHours, 10);
        }

        // Week Warrior
        if (stats.currentStreak >= 7 && !achievements['week-warrior'].unlocked) {
          achievements['week-warrior'].unlocked = true;
          achievements['week-warrior'].unlockedAt = new Date();
          achievements['week-warrior'].progress = 7;
          newlyUnlocked.push('week-warrior');
        } else {
          achievements['week-warrior'].progress = Math.min(stats.currentStreak, 7);
        }

        // Focused
        const maxCategoryHours = Object.values(stats.categoryHours).length > 0
          ? Math.max(...Object.values(stats.categoryHours))
          : 0;
        if (maxCategoryHours >= 5 && !achievements['focused'].unlocked) {
          achievements['focused'].unlocked = true;
          achievements['focused'].unlockedAt = new Date();
          achievements['focused'].progress = 5;
          newlyUnlocked.push('focused');
        } else {
          achievements['focused'].progress = Math.min(maxCategoryHours, 5);
        }

        // Speed Demon
        if (stats.activitiesToday >= 10 && !achievements['speed-demon'].unlocked) {
          achievements['speed-demon'].unlocked = true;
          achievements['speed-demon'].unlockedAt = new Date();
          achievements['speed-demon'].progress = 10;
          newlyUnlocked.push('speed-demon');
        } else {
          achievements['speed-demon'].progress = Math.min(stats.activitiesToday, 10);
        }

        // Century Club
        if (stats.totalHours >= 100 && !achievements['century-club'].unlocked) {
          achievements['century-club'].unlocked = true;
          achievements['century-club'].unlockedAt = new Date();
          achievements['century-club'].progress = 100;
          newlyUnlocked.push('century-club');
        } else {
          achievements['century-club'].progress = Math.min(stats.totalHours, 100);
        }

        // Streak Master
        if (stats.currentStreak >= 30 && !achievements['streak-master'].unlocked) {
          achievements['streak-master'].unlocked = true;
          achievements['streak-master'].unlockedAt = new Date();
          achievements['streak-master'].progress = 30;
          newlyUnlocked.push('streak-master');
        } else {
          achievements['streak-master'].progress = Math.min(stats.currentStreak, 30);
        }

        // Data Nerd
        const insightsCount = get().insightsViewCount;
        if (insightsCount >= 20 && !achievements['data-nerd'].unlocked) {
          achievements['data-nerd'].unlocked = true;
          achievements['data-nerd'].unlockedAt = new Date();
          achievements['data-nerd'].progress = 20;
          newlyUnlocked.push('data-nerd');
        } else {
          achievements['data-nerd'].progress = Math.min(insightsCount, 20);
        }

        set({
          achievements,
          recentlyUnlocked: [...get().recentlyUnlocked, ...newlyUnlocked],
        });

        return newlyUnlocked;
      },

      // Unlock achievement
      unlockAchievement: (id) =>
        set((state) => ({
          achievements: {
            ...state.achievements,
            [id]: {
              ...state.achievements[id],
              unlocked: true,
              unlockedAt: new Date(),
              progress: state.achievements[id].requirement,
            },
          },
          recentlyUnlocked: [...state.recentlyUnlocked, id],
        })),

      // Update progress
      updateProgress: (id, progress) =>
        set((state) => ({
          achievements: {
            ...state.achievements,
            [id]: {
              ...state.achievements[id],
              progress,
            },
          },
        })),

      // Clear recently unlocked
      clearRecentlyUnlocked: () => set({ recentlyUnlocked: [] }),

      // Increment insights view
      incrementInsightsView: () =>
        set((state) => ({ insightsViewCount: state.insightsViewCount + 1 })),

      // Get unlocked achievements
      getUnlockedAchievements: () => {
        return Object.values(get().achievements).filter((a) => a.unlocked);
      },

      // Get locked achievements
      getLockedAchievements: () => {
        return Object.values(get().achievements).filter((a) => !a.unlocked);
      },

      // Get achievement by ID
      getAchievementById: (id) => {
        return get().achievements[id];
      },

      // Get total unlocked
      getTotalUnlocked: () => {
        return Object.values(get().achievements).filter((a) => a.unlocked).length;
      },

      // Get unlock percentage
      getUnlockPercentage: () => {
        const total = Object.keys(get().achievements).length;
        const unlocked = get().getTotalUnlocked();
        return total > 0 ? Math.round((unlocked / total) * 100) : 0;
      },
    }),
    {
      name: 'achievements-storage',
    }
  )
);
