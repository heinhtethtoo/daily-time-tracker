'use client';

import React from 'react';
import { Play, Pause, Timer as TimerIcon, Zap } from 'lucide-react';
import { formatTime } from '@/utils/time';
import { Category } from '@/types/tracker';
import { designSystem, getCategoryColor } from '@/lib/design-system';

interface TimerProps {
  isTracking: boolean;
  elapsedTime: number;
  currentCategory: string;
  categories: Category[];
  isPomodoroEnabled: boolean;
  pomodoroMode: 'work' | 'break';
  pomodoroCount: number;
  totalBreakTime: number;
  onToggleTracking: () => void;
  onCategorySelect: (categoryId: string) => void;
  onTogglePomodoro: () => void;
  getPomodoroTimeRemaining: () => string | null;
  getPomodoroProgress: () => number;
  getCurrentSessionDisplay: () => string;
}

export const TimerEnhanced: React.FC<TimerProps> = ({
  isTracking,
  elapsedTime,
  currentCategory,
  categories,
  isPomodoroEnabled,
  pomodoroMode,
  pomodoroCount,
  onToggleTracking,
  onCategorySelect,
  onTogglePomodoro,
  getPomodoroTimeRemaining,
  getPomodoroProgress,
  getCurrentSessionDisplay,
}) => {
  const categoryColors = currentCategory ? getCategoryColor(currentCategory) : null;
  const progress = getPomodoroProgress();

  // Calculate circular progress
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl">
      {/* Header with Pomodoro Toggle */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl md:text-2xl font-bold flex items-center text-gray-900 dark:text-white">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mr-3 shadow-lg">
            <TimerIcon className="text-white" size={20} />
          </div>
          Activity Timer
        </h2>

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300 hidden sm:block">
            Pomodoro Mode
          </span>
          <button
            onClick={onTogglePomodoro}
            className={`relative inline-flex items-center h-8 rounded-full w-16 transition-all duration-300 ${
              isPomodoroEnabled
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg'
                : 'bg-gray-200 dark:bg-gray-700'
            }`}
            title={isPomodoroEnabled ? "Disable Pomodoro" : "Enable Pomodoro"}
          >
            <span
              className={`inline-block w-6 h-6 transform rounded-full bg-white transition-transform duration-300 shadow-md ${
                isPomodoroEnabled ? 'translate-x-9' : 'translate-x-1'
              }`}
            />
            {isPomodoroEnabled && (
              <Zap className="absolute left-2 text-white" size={14} />
            )}
          </button>
        </div>
      </div>

      {/* Pomodoro Session Info */}
      {isPomodoroEnabled && isTracking && (
        <div className="mb-4 p-3 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-100 dark:border-indigo-800 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${pomodoroMode === 'work' ? 'bg-indigo-500' : 'bg-green-500'} animate-pulse`}></div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                {getCurrentSessionDisplay()}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {pomodoroCount > 0 && (
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 px-2 py-1 rounded-full">
                  🍅 {pomodoroCount} completed
                </span>
              )}
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {getPomodoroTimeRemaining()} left
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Category Selection */}
      <div className="mb-8">
        <label className="block text-sm font-semibold mb-4 text-gray-700 dark:text-gray-200">
          Choose Category:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map(category => {
            const isSelected = currentCategory === category.id;
            const catColors = getCategoryColor(category.id);

            return (
              <button
                key={category.id}
                onClick={() => !isTracking && onCategorySelect(category.id)}
                disabled={isTracking}
                className={`
                  group relative px-4 py-4 rounded-xl font-medium transition-all duration-300
                  flex flex-col items-center justify-center gap-2 min-h-[88px]
                  ${isTracking ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:-translate-y-1'}
                  ${isSelected
                    ? 'shadow-xl transform scale-105'
                    : 'bg-white dark:bg-gray-800 shadow-md hover:shadow-lg'
                  }
                `}
                style={{
                  backgroundColor: isSelected ? catColors.light : undefined,
                  borderWidth: '2px',
                  borderColor: isSelected ? catColors.main : 'transparent',
                  boxShadow: isSelected ? `0 8px 24px ${catColors.glow}` : undefined,
                }}
              >
                {/* Icon Circle */}
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                    ${isSelected ? 'scale-110' : 'group-hover:scale-110'}
                  `}
                  style={{
                    backgroundColor: catColors.main,
                    boxShadow: isSelected ? `0 4px 12px ${catColors.glow}` : undefined,
                  }}
                >
                  <div className={`w-3 h-3 rounded-full ${isSelected ? 'bg-white' : 'bg-white/70'}`}></div>
                </div>

                {/* Category Name */}
                <span
                  className="text-sm font-semibold transition-colors duration-300"
                  style={{
                    color: isSelected ? catColors.accent : category.color,
                  }}
                >
                  {category.name}
                </span>

                {/* Selection Indicator */}
                {isSelected && (
                  <div
                    className="absolute -top-1 -right-1 w-6 h-6 bg-white dark:bg-gray-900 rounded-full border-2 flex items-center justify-center animate-scale-in"
                    style={{ borderColor: catColors.main }}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: catColors.main }}></div>
                  </div>
                )}

                {/* Hover Glow Effect - Behind content */}
                {!isTracking && !isSelected && (
                  <div
                    className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none -z-10"
                    style={{
                      background: `linear-gradient(135deg, ${catColors.light}50, ${catColors.lighter}30)`,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Timer Display with Circular Progress */}
      <div className="relative flex flex-col items-center mb-8">
        {/* Circular Progress */}
        {isPomodoroEnabled && isTracking && (
          <svg className="absolute -z-10" width="280" height="280">
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke="#E5E7EB"
              strokeWidth="8"
              className="dark:stroke-gray-700"
            />
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke={pomodoroMode === 'work' ? '#6366F1' : '#10B981'}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
              style={{
                transform: 'rotate(-90deg)',
                transformOrigin: '140px 140px',
              }}
            />
          </svg>
        )}

        {/* Timer Content */}
        <div className="relative z-10 text-center p-8 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-inner min-w-[280px]">
          <div
            className={`text-6xl md:text-7xl font-bold mb-2 transition-all duration-300 font-mono ${
              isTracking
                ? isPomodoroEnabled
                  ? pomodoroMode === 'work'
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-green-500 dark:text-green-400'
                  : 'text-indigo-600 dark:text-indigo-400'
                : 'text-gray-400 dark:text-gray-500'
            }`}
          >
            {formatTime(elapsedTime)}
          </div>

          <div className="text-sm text-gray-500 dark:text-gray-400 flex flex-col items-center gap-1">
            {isTracking ? (
              <>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                  <span className="font-medium">Recording in progress</span>
                </div>
                {categoryColors && (
                  <div
                    className="text-xs px-3 py-1 rounded-full font-semibold mt-1"
                    style={{
                      backgroundColor: categoryColors.light,
                      color: categoryColors.accent,
                    }}
                  >
                    {categories.find(cat => cat.id === currentCategory)?.name}
                  </div>
                )}
              </>
            ) : (
              <span className="font-medium">Ready to start tracking</span>
            )}
          </div>
        </div>
      </div>

      {/* Start/Stop Button */}
      <div className="flex justify-center">
        <button
          onClick={onToggleTracking}
          disabled={!currentCategory && !isTracking}
          className={`
            group px-8 py-4 rounded-2xl text-white font-bold text-lg
            flex items-center justify-center gap-3 min-w-[240px]
            transition-all duration-300 transform
            ${isTracking
              ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl hover:-translate-y-1'
              : currentCategory
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg hover:shadow-xl hover:-translate-y-1'
                : 'bg-gray-400 dark:bg-gray-700 cursor-not-allowed opacity-60'
            }
          `}
          style={{
            boxShadow: isTracking
              ? '0 10px 30px rgba(239, 68, 68, 0.3)'
              : currentCategory
                ? '0 10px 30px rgba(99, 102, 241, 0.3)'
                : undefined,
          }}
        >
          {isTracking ? (
            <>
              <Pause size={24} className="group-hover:scale-110 transition-transform" />
              <span>Stop Timer</span>
            </>
          ) : (
            <>
              <Play size={24} className="group-hover:scale-110 transition-transform" />
              <span>
                Start {categories.find(cat => cat.id === currentCategory)?.name || 'Timer'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
