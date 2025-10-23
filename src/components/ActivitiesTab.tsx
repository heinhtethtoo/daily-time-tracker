'use client';

import React from 'react';
import { List, FileText, RefreshCw } from 'lucide-react';
import { Activity } from '@/types/tracker';
import { CATEGORIES } from '@/constants/categories';
import { formatTime } from '@/utils/time';
import { ActivityItemEnhanced } from './ActivityItemEnhanced';
import { ActivityCardPlayful } from './ActivityCardPlayful';
import { TimerEnhanced } from './TimerEnhanced';
import { TimerHero } from './TimerHero';

interface ActivitiesTabProps {
  activities: Activity[];
  isTracking: boolean;
  elapsedTime: number;
  currentCategory: string;
  activityName: string;
  isPomodoroEnabled: boolean;
  pomodoroMode: 'work' | 'break';
  pomodoroCount: number;
  totalBreakTime: number;
  onToggleTracking: () => void;
  onCategorySelect: (categoryId: string) => void;
  onTogglePomodoro: () => void;
  onResetDay: () => void;
  onResetAll: () => void;
  getPomodoroTimeRemaining: () => string | null;
  getPomodoroProgress: () => number;
  getCurrentSessionDisplay: () => string;
  getTotalTrackedTime: () => number;
  getUntrackedTime: () => number;
}

export const ActivitiesTab: React.FC<ActivitiesTabProps> = ({
  activities,
  isTracking,
  elapsedTime,
  currentCategory,
  activityName,
  isPomodoroEnabled,
  pomodoroMode,
  pomodoroCount,
  totalBreakTime,
  onToggleTracking,
  onCategorySelect,
  onTogglePomodoro,
  onResetDay,
  onResetAll,
  getPomodoroTimeRemaining,
  getPomodoroProgress,
  getCurrentSessionDisplay,
  getTotalTrackedTime,
  getUntrackedTime
}) => {
  return (
    <div className="space-y-3">
      {/* Today's Activities */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 transition-all duration-300">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-base md:text-lg font-bold flex items-center text-gray-900 dark:text-white">
            <div className="w-8 h-8 rounded-lg bg-blue-600 dark:bg-blue-500 flex items-center justify-center mr-2">
              <List className="text-white" size={16} />
            </div>
            Today&apos;s Activities
          </h2>
          <div className="flex items-center gap-2">
            {isTracking && (
              <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                <span className="text-blue-600 dark:text-blue-400 text-xs font-semibold hidden sm:block">Recording</span>
                <span className="text-blue-600 dark:text-blue-400 text-xs font-semibold sm:hidden">●</span>
              </div>
            )}
            <button
              onClick={onResetDay}
              className="px-2 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded flex items-center gap-1 transition-all"
              title="Reset today's activities"
            >
              <RefreshCw size={12} />
              <span className="hidden sm:inline">Reset Day</span>
            </button>
            <button
              onClick={onResetAll}
              className="px-2 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded flex items-center gap-1 transition-all"
              title="Reset ALL activities"
            >
              <RefreshCw size={12} />
              <span className="hidden sm:inline">Reset ALL</span>
            </button>
          </div>
        </div>

        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-center text-gray-500">
            <FileText size={32} className="mb-2 opacity-50" />
            <h3 className="text-sm font-medium mb-1">No activities tracked yet</h3>
            <p className="text-xs max-w-md">
              Start tracking your first activity using the timer below.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
            {[...activities]
              .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
              .map(activity => (
                <ActivityItemEnhanced
                  key={activity.id}
                  activity={activity}
                  categoryName={CATEGORIES.find(cat => cat.id === activity.category)?.name || activity.category}
                />
              ))
            }
          </div>
        )}
      </div>

      {/* Hero Timer Component */}
      <TimerHero
        isTracking={isTracking}
        elapsedTime={elapsedTime}
        currentCategory={currentCategory}
        categories={CATEGORIES}
        isPomodoroEnabled={isPomodoroEnabled}
        pomodoroMode={pomodoroMode}
        pomodoroCount={pomodoroCount}
        onToggleTracking={onToggleTracking}
        onCategorySelect={onCategorySelect}
        onTogglePomodoro={onTogglePomodoro}
        getPomodoroTimeRemaining={getPomodoroTimeRemaining}
        getPomodoroProgress={getPomodoroProgress}
        getCurrentSessionDisplay={getCurrentSessionDisplay}
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Tracked Time Card */}
        <div className="bg-blue-600 dark:bg-blue-500 rounded-lg p-4 text-center text-white">
          <div className="text-2xl mb-1">⏱️</div>
          <div className="text-xs font-semibold mb-1 uppercase">Total Focus Time</div>
          <div className="text-2xl font-bold font-mono">
            {formatTime(getTotalTrackedTime())}
          </div>
          <div className="mt-1 text-xs opacity-80">Keep crushing it! 🔥</div>
        </div>

        {/* Completed Tasks Card */}
        <div className="bg-emerald-600 dark:bg-emerald-500 rounded-lg p-4 text-center text-white">
          <div className="text-2xl mb-1">✅</div>
          <div className="text-xs font-semibold mb-1 uppercase">Completed</div>
          <div className="text-2xl font-bold">
            {activities.filter(a => !a.inProgress).length}
            <span className="text-sm font-semibold ml-1">tasks</span>
          </div>
          <div className="mt-1 text-xs opacity-80">You&apos;re on fire! 🌟</div>
        </div>

        {/* Break Time Card */}
        <div className="bg-orange-500 dark:bg-orange-400 rounded-lg p-4 text-center text-white">
          <div className="text-2xl mb-1">☕</div>
          <div className="text-xs font-semibold mb-1 uppercase">Chill Time</div>
          <div className="text-2xl font-bold font-mono">
            {formatTime(getUntrackedTime())}
          </div>
          {isPomodoroEnabled && totalBreakTime > 0 && (
            <div className="mt-1 text-xs font-semibold opacity-80">
              🍅 {Math.floor(totalBreakTime / 60)}min Pomodoro Break
            </div>
          )}
          {(!isPomodoroEnabled || totalBreakTime === 0) && (
            <div className="mt-1 text-xs opacity-80">Recharge well! ✨</div>
          )}
        </div>
      </div>
    </div>
  );
};