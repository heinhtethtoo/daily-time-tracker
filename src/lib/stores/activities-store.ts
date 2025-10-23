import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Activity, ArchivedActivities } from '@/types/tracker';

interface ActivitiesState {
  // State
  activities: Activity[];
  archivedActivities: ArchivedActivities;

  // Actions
  addActivity: (activity: Activity) => void;
  updateActivity: (id: number, updates: Partial<Activity>) => void;
  removeActivity: (id: number) => void;
  clearTodayActivities: () => void;
  clearAllActivities: () => void;
  archiveActivitiesByDate: (dateStr: string, activities: Activity[]) => void;
  deleteArchivedDay: (dateStr: string) => void;

  // Computed
  getTodayActivities: () => Activity[];
  getActivityById: (id: number) => Activity | undefined;
  getActivitiesByDate: (date: Date) => Activity[];
  getInProgressActivity: () => Activity | undefined;
  getArchivedDays: () => string[];
  getTotalTrackedTime: () => number;
  getCategorySummary: () => Array<{
    category: string;
    name: string;
    color: string;
    totalSeconds: number;
    count: number;
    percentage: number;
  }>;
}

export const useActivitiesStore = create<ActivitiesState>()(
  persist(
    (set, get) => ({
      // Initial state
      activities: [],
      archivedActivities: {},

      // Add new activity
      addActivity: (activity) =>
        set((state) => ({
          activities: [...state.activities, activity],
        })),

      // Update existing activity
      updateActivity: (id, updates) =>
        set((state) => ({
          activities: state.activities.map((activity) =>
            activity.id === id ? { ...activity, ...updates } : activity
          ),
        })),

      // Remove activity
      removeActivity: (id) =>
        set((state) => ({
          activities: state.activities.filter((activity) => activity.id !== id),
        })),

      // Clear today's activities (archive them first)
      clearTodayActivities: () => {
        const today = new Date().toISOString().split('T')[0];
        const todayActivities = get().getTodayActivities();

        if (todayActivities.length > 0) {
          get().archiveActivitiesByDate(today, todayActivities);
        }

        set((state) => ({
          activities: state.activities.filter((activity) => {
            const activityDate = new Date(activity.startTime).toISOString().split('T')[0];
            return activityDate !== today;
          }),
        }));
      },

      // Clear all activities (archive them first)
      clearAllActivities: () => {
        const allActivities = get().activities;
        const groupedByDate: ArchivedActivities = {};

        allActivities.forEach((activity) => {
          const dateStr = new Date(activity.startTime).toISOString().split('T')[0];
          if (!groupedByDate[dateStr]) {
            groupedByDate[dateStr] = [];
          }
          groupedByDate[dateStr].push(activity);
        });

        set((state) => ({
          activities: [],
          archivedActivities: { ...state.archivedActivities, ...groupedByDate },
        }));
      },

      // Archive activities for a specific date
      archiveActivitiesByDate: (dateStr, activities) =>
        set((state) => ({
          archivedActivities: {
            ...state.archivedActivities,
            [dateStr]: activities,
          },
        })),

      // Delete archived day
      deleteArchivedDay: (dateStr) =>
        set((state) => {
          const { [dateStr]: removed, ...rest } = state.archivedActivities;
          return { archivedActivities: rest };
        }),

      // Get today's activities
      getTodayActivities: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().activities.filter((activity) => {
          const activityDate = new Date(activity.startTime).toISOString().split('T')[0];
          return activityDate === today;
        });
      },

      // Get activity by ID
      getActivityById: (id) => {
        return get().activities.find((activity) => activity.id === id);
      },

      // Get activities by date
      getActivitiesByDate: (date) => {
        const dateStr = date.toISOString().split('T')[0];
        return get().activities.filter((activity) => {
          const activityDate = new Date(activity.startTime).toISOString().split('T')[0];
          return activityDate === dateStr;
        });
      },

      // Get in-progress activity
      getInProgressActivity: () => {
        return get().activities.find((activity) => activity.inProgress);
      },

      // Get all archived days sorted by date (newest first)
      getArchivedDays: () => {
        const { archivedActivities } = get();
        return Object.keys(archivedActivities).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
      },

      // Get total tracked time for today in seconds
      getTotalTrackedTime: () => {
        const todayActivities = get().getTodayActivities();
        return todayActivities
          .filter((a) => !a.inProgress)
          .reduce((total, activity) => total + (activity.durationInSeconds || 0), 0);
      },

      // Get category summary for today
      getCategorySummary: () => {
        const todayActivities = get().getTodayActivities().filter((a) => !a.inProgress);
        const summary: Record<string, { category: string; name: string; color: string; totalSeconds: number; count: number }> = {};

        todayActivities.forEach((activity) => {
          if (!summary[activity.category]) {
            summary[activity.category] = {
              category: activity.category,
              name: activity.category,
              color: activity.color,
              totalSeconds: 0,
              count: 0,
            };
          }

          summary[activity.category].totalSeconds += activity.durationInSeconds || 0;
          summary[activity.category].count += 1;
        });

        const totalTime = todayActivities.reduce(
          (sum, activity) => sum + (activity.durationInSeconds || 0),
          0
        );

        return Object.values(summary).map((cat) => ({
          ...cat,
          percentage: totalTime > 0 ? ((cat.totalSeconds / totalTime) * 100).toFixed(1) : '0.0',
        }));
      },
    }),
    {
      name: 'activities-storage',
    }
  )
);
